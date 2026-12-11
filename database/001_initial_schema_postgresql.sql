-- ============================================================================
-- SGDRC — ESAP | Migración Inicial PostgreSQL 16+
-- Archivo: 001_initial_schema_postgresql.sql
-- Alineado con: Manual SGD EI-MA-001, Procedimiento SACES FV-PT-019,
--               Decreto 1330 de 2019, Acuerdo AGN 042 de 2002
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Esquemas lógicos por contexto delimitado
CREATE SCHEMA IF NOT EXISTS sec; -- Seguridad, Territoriales, RBAC y Contratistas
CREATE SCHEMA IF NOT EXISTS trd; -- Tablas de Retención Documental y Factores CNA/SACES
CREATE SCHEMA IF NOT EXISTS doc; -- Programas, Expedientes, Documentos y Versiones
CREATE SCHEMA IF NOT EXISTS aud; -- Pista de Auditoría Inmutable (Hash-Chain SHA-256)

-- ============================================================================
-- 1. ESQUEMA sec: TERRITORIALES, ROLES, USUARIOS Y CONTRATISTAS
-- ============================================================================

CREATE TABLE sec.territorials (
    id                  SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code                VARCHAR(4)   NOT NULL UNIQUE,       -- '01' .. '17'
    manual_dependency   VARCHAR(16)  NOT NULL UNIQUE,       -- '12_100', '12_100_1' .. '12_100_16'
    name                VARCHAR(120) NOT NULL UNIQUE,
    headquarters_city   VARCHAR(100) NOT NULL,
    department_names    TEXT[]       NOT NULL DEFAULT '{}',
    hex_color           VARCHAR(7)   NOT NULL DEFAULT '#0F62AC',
    is_central          BOOLEAN      NOT NULL DEFAULT FALSE,
    is_active           BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at_utc      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE sec.roles (
    id          SMALLINT     PRIMARY KEY,
    code        VARCHAR(32)  NOT NULL UNIQUE,
    name        VARCHAR(80)  NOT NULL UNIQUE,
    scope       VARCHAR(40)  NOT NULL, -- 'Nacional' | 'Territorial' | 'Asignado'
    permissions JSONB        NOT NULL DEFAULT '{}'
);

CREATE TABLE sec.users (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    external_ad_id  VARCHAR(128) NOT NULL UNIQUE,
    username        VARCHAR(80)  NOT NULL UNIQUE,
    full_name       VARCHAR(160) NOT NULL,
    email           VARCHAR(160) NOT NULL UNIQUE,
    territorial_id  SMALLINT     NULL REFERENCES sec.territorials(id),
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    last_login_utc  TIMESTAMPTZ  NULL,
    created_at_utc  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE sec.user_roles (
    user_id            UUID        NOT NULL REFERENCES sec.users(id) ON DELETE CASCADE,
    role_id            SMALLINT    NOT NULL REFERENCES sec.roles(id),
    territorial_id     SMALLINT    NULL REFERENCES sec.territorials(id), -- NULL = alcance nacional
    assigned_at_utc    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    assigned_by        UUID        NULL REFERENCES sec.users(id),
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE sec.contractor_assignments (
    id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID         NOT NULL REFERENCES sec.users(id),
    contract_number VARCHAR(50)  NOT NULL UNIQUE,
    object_summary  VARCHAR(300) NOT NULL,
    territorial_id  SMALLINT     NOT NULL REFERENCES sec.territorials(id),
    program_snies   VARCHAR(16)  NULL,
    start_date      DATE         NOT NULL,
    end_date        DATE         NOT NULL,
    is_revoked      BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at_utc  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_contractor_dates CHECK (end_date >= start_date)
);

CREATE INDEX idx_contractors_active_window
    ON sec.contractor_assignments (user_id, start_date, end_date)
    WHERE is_revoked = FALSE;

-- ============================================================================
-- 2. ESQUEMA trd: SERIES, SUBSERIES, TIPOS DOCUMENTALES Y FACTORES
-- ============================================================================

CREATE TABLE trd.series (
    id              SMALLINT     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code            VARCHAR(10)  NOT NULL UNIQUE, -- Ej: '10'
    name            VARCHAR(180) NOT NULL,
    description     TEXT         NULL,
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE
);

CREATE TABLE trd.subseries (
    id                  SMALLINT     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    series_id           SMALLINT     NOT NULL REFERENCES trd.series(id),
    code                VARCHAR(16)  NOT NULL UNIQUE, -- Ej: '10.01' .. '10.05'
    name                VARCHAR(200) NOT NULL,
    retention_gestion   SMALLINT     NOT NULL DEFAULT 5,
    retention_central   SMALLINT     NOT NULL DEFAULT 10,
    final_disposition   VARCHAR(40)  NOT NULL DEFAULT 'Conservación Total',
    allowed_extensions  VARCHAR(100) NOT NULL DEFAULT '.pdf,.docx,.xlsx',
    requires_pdfa_close BOOLEAN      NOT NULL DEFAULT TRUE,
    is_active           BOOLEAN      NOT NULL DEFAULT TRUE,
    CONSTRAINT chk_subseries_disposition CHECK (
        final_disposition IN ('Conservación Total', 'Eliminación', 'Selección', 'Digitalización')
    )
);

CREATE TABLE trd.document_types (
    id              SMALLINT     GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    subseries_id    SMALLINT     NOT NULL REFERENCES trd.subseries(id),
    code_acronym    VARCHAR(10)  NOT NULL, -- Ej: 'AUT', 'CON', 'RES', 'SOL', 'EVI'
    name            VARCHAR(160) NOT NULL,
    saces_procedure VARCHAR(30)  NULL,     -- Ej: 'FV-PT-019', 'FV-FO-040', 'FV-FO-027'
    is_mandatory    BOOLEAN      NOT NULL DEFAULT FALSE,
    UNIQUE (subseries_id, code_acronym)
);

CREATE TABLE trd.quality_factors (
    id          SMALLINT     PRIMARY KEY, -- 1..9
    code        VARCHAR(4)   NOT NULL UNIQUE, -- 'F1'..'F9'
    name        VARCHAR(160) NOT NULL,
    weight_pct  SMALLINT     NOT NULL CHECK (weight_pct > 0 AND weight_pct <= 100),
    description TEXT         NULL
);

-- ============================================================================
-- 3. ESQUEMA doc: PROGRAMAS, EXPEDIENTES, DOCUMENTOS, VERSIONES Y COMENTARIOS
-- ============================================================================

CREATE TABLE doc.academic_programs (
    id                    UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    snies_code            VARCHAR(16)  NOT NULL UNIQUE,
    name                  VARCHAR(220) NOT NULL,
    education_level       VARCHAR(40)  NOT NULL, -- 'Pregrado' | 'Especialización' | 'Maestría'
    modality              VARCHAR(40)  NOT NULL, -- 'Presencial' | 'A Distancia' | 'Virtual'
    territorial_id        SMALLINT     NOT NULL REFERENCES sec.territorials(id),
    rc_resolution         VARCHAR(80)  NULL,
    rc_expiration_date    DATE         NULL,
    high_quality_status   VARCHAR(60)  NOT NULL DEFAULT 'Elegible CNA',
    progress_pct          SMALLINT     NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
    created_at_utc        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE doc.expedientes (
    id                  UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    code                VARCHAR(40)  NOT NULL UNIQUE, -- Ej: 'EXP-2026-01-110542'
    program_id          UUID         NOT NULL REFERENCES doc.academic_programs(id),
    territorial_id      SMALLINT     NOT NULL REFERENCES sec.territorials(id),
    series_id           SMALLINT     NOT NULL REFERENCES trd.series(id),
    process_type        VARCHAR(60)  NOT NULL, -- 'Renovación RC' | 'Registro Nuevo' | 'Modificación' | 'Acreditación' | 'Autoevaluación'
    status              VARCHAR(32)  NOT NULL DEFAULT 'EnElaboracion',
    current_stage       SMALLINT     NOT NULL DEFAULT 1 CHECK (current_stage BETWEEN 1 AND 5),
    saces_radicado      VARCHAR(60)  NULL,
    saces_radicado_date DATE         NULL,
    due_date            DATE         NULL,
    closed_at_utc       TIMESTAMPTZ  NULL,
    closed_by_user_id   UUID         NULL REFERENCES sec.users(id),
    relative_folder_path VARCHAR(500) NOT NULL,
    created_by_user_id  UUID         NOT NULL REFERENCES sec.users(id),
    created_at_utc      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_expediente_status CHECK (
        status IN ('EnElaboracion', 'EnRevision', 'PorRadicar', 'RadicadoSACES', 'CerradoFUID')
    )
);

CREATE TABLE doc.expediente_factor_scores (
    expediente_id UUID     NOT NULL REFERENCES doc.expedientes(id) ON DELETE CASCADE,
    factor_id     SMALLINT NOT NULL REFERENCES trd.quality_factors(id),
    score_pct     SMALLINT NOT NULL CHECK (score_pct BETWEEN 0 AND 100),
    updated_at_utc TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (expediente_id, factor_id)
);

CREATE TABLE doc.document_records (
    id                      UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    expediente_id           UUID         NOT NULL REFERENCES doc.expedientes(id),
    subseries_id            SMALLINT     NOT NULL REFERENCES trd.subseries(id),
    document_type_id        SMALLINT     NOT NULL REFERENCES trd.document_types(id),
    factor_id               SMALLINT     NULL REFERENCES trd.quality_factors(id),
    folio_number            INTEGER      NOT NULL CHECK (folio_number >= 1),
    official_filename       VARCHAR(255) NOT NULL UNIQUE,
    original_filename       VARCHAR(255) NOT NULL,
    title                   VARCHAR(240) NOT NULL,
    status                  VARCHAR(30)  NOT NULL DEFAULT 'EnElaboracion',
    current_major_version   INTEGER      NOT NULL DEFAULT 0,
    current_minor_version   INTEGER      NOT NULL DEFAULT 1,
    current_version_tag     VARCHAR(20)  GENERATED ALWAYS AS (
        'v' || current_major_version::TEXT || '.' || current_minor_version::TEXT
    ) STORED,
    locked_by_user_id       UUID         NULL REFERENCES sec.users(id),
    lock_expires_at_utc     TIMESTAMPTZ  NULL,
    is_legacy_migrated      BOOLEAN      NOT NULL DEFAULT FALSE,
    created_by_user_id      UUID         NOT NULL REFERENCES sec.users(id),
    created_at_utc          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at_utc          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_document_status CHECK (
        status IN ('Borrador', 'EnElaboracion', 'EnRevision', 'ConObservaciones', 'Aprobado', 'Archivado')
    )
);

CREATE INDEX idx_doc_records_expediente_status
    ON doc.document_records (expediente_id, status)
    INCLUDE (official_filename, current_version_tag, updated_at_utc);

CREATE INDEX idx_doc_records_locked
    ON doc.document_records (locked_by_user_id, lock_expires_at_utc)
    WHERE locked_by_user_id IS NOT NULL;

CREATE TABLE doc.document_versions (
    id                  UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    document_record_id  UUID         NOT NULL REFERENCES doc.document_records(id) ON DELETE CASCADE,
    major_version       INTEGER      NOT NULL,
    minor_version       INTEGER      NOT NULL,
    version_tag         VARCHAR(20)  GENERATED ALWAYS AS (
        'v' || major_version::TEXT || '.' || minor_version::TEXT
    ) STORED,
    relative_unc_path   VARCHAR(600) NOT NULL,
    file_extension      VARCHAR(16)  NOT NULL,
    mime_type           VARCHAR(120) NOT NULL,
    file_size_bytes     BIGINT       NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 262144000), -- 250 MB max
    sha256_hash         CHAR(64)     NOT NULL,
    is_pdfa_compliant   BOOLEAN      NOT NULL DEFAULT FALSE,
    review_observation  TEXT         NULL,
    uploaded_by_user_id UUID         NOT NULL REFERENCES sec.users(id),
    uploaded_at_utc     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    UNIQUE (document_record_id, major_version, minor_version)
);

CREATE INDEX idx_doc_versions_sha256
    ON doc.document_versions (sha256_hash);

CREATE TABLE doc.document_comments (
    id                  UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    document_record_id  UUID         NOT NULL REFERENCES doc.document_records(id) ON DELETE CASCADE,
    document_version_id UUID         NULL REFERENCES doc.document_versions(id),
    author_user_id      UUID         NOT NULL REFERENCES sec.users(id),
    author_role_name    VARCHAR(80)  NOT NULL,
    comment_type        VARCHAR(30)  NOT NULL DEFAULT 'Observacion', -- 'Observacion' | 'Devolucion' | 'Aprobacion'
    body                TEXT         NOT NULL,
    created_at_utc      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_doc_comments_record
    ON doc.document_comments (document_record_id, created_at_utc DESC);

-- ============================================================================
-- 4. ESQUEMA aud: BITÁCORA INMUTABLE APPEND-ONLY CON HASH CHAIN SHA-256
-- ============================================================================

CREATE TABLE aud.audit_log_entries (
    sequence_id         BIGINT       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    event_id            UUID         NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    timestamp_utc       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    actor_user_id       UUID         NULL REFERENCES sec.users(id),
    actor_username      VARCHAR(80)  NOT NULL,
    actor_role          VARCHAR(80)  NOT NULL,
    territorial_code    VARCHAR(4)   NULL,
    action_code         VARCHAR(64)  NOT NULL, -- 'CARGA_INICIAL', 'CHECKOUT_BLOQUEO', 'APROBACION_V1', etc.
    target_entity       VARCHAR(64)  NOT NULL,
    target_id           VARCHAR(120) NOT NULL,
    detail_summary      TEXT         NOT NULL,
    file_sha256         CHAR(64)     NULL,
    ip_address          INET         NULL,
    previous_entry_hash CHAR(64)     NOT NULL, -- '0000...0000' para bloque génesis
    entry_hash          CHAR(64)     NOT NULL UNIQUE
);

CREATE INDEX idx_audit_timestamp_action
    ON aud.audit_log_entries (timestamp_utc DESC, action_code);

CREATE INDEX idx_audit_target
    ON aud.audit_log_entries (target_entity, target_id);

-- Protección estricta contra UPDATE o DELETE en PostgreSQL (Append-Only)
CREATE OR REPLACE FUNCTION aud.fn_prevent_audit_tampering()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE EXCEPTION 'VIOLACIÓN DE INTEGRIDAD: La tabla aud.audit_log_entries es estrictamente Append-Only (Acuerdo AGN 042 / ISO 27001). Operación % rechazada.', TG_OP
        USING ERRCODE = '42501';
END;
$$;

CREATE TRIGGER trg_audit_log_prevent_tampering
    BEFORE UPDATE OR DELETE ON aud.audit_log_entries
    FOR EACH ROW
    EXECUTE FUNCTION aud.fn_prevent_audit_tampering();

-- Función SQL para verificar la cadena criptográfica completa desde PostgreSQL
CREATE OR REPLACE FUNCTION aud.fn_verify_hash_chain()
RETURNS TABLE (
    total_entries      BIGINT,
    broken_sequence_id BIGINT,
    is_intact          BOOLEAN
)
LANGUAGE plpgsql
AS $$
DECLARE
    rec                RECORD;
    expected_prev_hash CHAR(64) := REPEAT('0', 64);
    calculated_hash    CHAR(64);
    cnt                BIGINT := 0;
BEGIN
    FOR rec IN
        SELECT *
        FROM aud.audit_log_entries
        ORDER BY sequence_id ASC
    LOOP
        cnt := cnt + 1;
        IF rec.previous_entry_hash <> expected_prev_hash THEN
            RETURN QUERY SELECT cnt, rec.sequence_id, FALSE;
            RETURN;
        END IF;

        calculated_hash := ENCODE(
            DIGEST(
                CONCAT(
                    rec.event_id::TEXT, '|',
                    TO_CHAR(rec.timestamp_utc AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'), '|',
                    rec.actor_username, '|',
                    rec.action_code, '|',
                    rec.target_id, '|',
                    COALESCE(rec.file_sha256, ''), '|',
                    rec.previous_entry_hash
                ),
                'sha256'
            ),
            'hex'
        );

        IF rec.entry_hash <> calculated_hash THEN
            RETURN QUERY SELECT cnt, rec.sequence_id, FALSE;
            RETURN;
        END IF;

        expected_prev_hash := rec.entry_hash;
    END LOOP;

    RETURN QUERY SELECT cnt, NULL::BIGINT, TRUE;
END;
$$;
