-- ============================================================================
-- SGDRC — ESAP | Datos Semilla Institucionales PostgreSQL 16+
-- Archivo: 002_seed_data_postgresql.sql
-- Alineado con: Manual SGD EI-MA-001 (Dependencias Periodo 12),
--               Catálogo SNIES ESAP y Matriz RBAC de 5 roles
-- ============================================================================

BEGIN;

-- 1. 17 Territoriales ESAP (Sede Central + 16 Direcciones Territoriales)
INSERT INTO sec.territorials (code, manual_dependency, name, headquarters_city, department_names, hex_color, is_central)
VALUES
  ('01', '12_100',    'Sede Central',                'Bogotá D.C.',       ARRAY['Bogotá D.C.'],                                           '#0F62AC', TRUE),
  ('02', '12_100_1',  'Antioquia',                   'Medellín',          ARRAY['Antioquia'],                                             '#D64550', FALSE),
  ('03', '12_100_2',  'Atlántico',                   'Barranquilla',      ARRAY['Atlántico','Cesar','La Guajira','Magdalena','San Andrés'], '#1B998B', FALSE),
  ('04', '12_100_3',  'Bolívar',                     'Cartagena',         ARRAY['Bolívar','Córdoba','Sucre'],                             '#F4A261', FALSE),
  ('05', '12_100_4',  'Boyacá',                      'Tunja',             ARRAY['Boyacá','Casanare'],                                     '#4A7C59', FALSE),
  ('06', '12_100_5',  'Caldas',                      'Manizales',         ARRAY['Caldas'],                                                '#8E44AD', FALSE),
  ('07', '12_100_6',  'Cauca',                       'Popayán',           ARRAY['Cauca'],                                                 '#2B9348', FALSE),
  ('08', '12_100_7',  'Chocó',                       'Quibdó',            ARRAY['Chocó'],                                                 '#008B8B', FALSE),
  ('09', '12_100_8',  'Cundinamarca',                'Fusagasugá',        ARRAY['Cundinamarca','Amazonas','Guainía','Guaviare','Vaupés'], '#577590', FALSE),
  ('10', '12_100_9',  'Huila',                       'Neiva',             ARRAY['Huila','Caquetá','Putumayo'],                            '#E07A5F', FALSE),
  ('11', '12_100_10', 'Meta',                        'Villavicencio',     ARRAY['Meta','Arauca','Vichada'],                               '#3D5A80', FALSE),
  ('12', '12_100_11', 'Nariño',                      'Pasto',             ARRAY['Nariño'],                                                '#7209B7', FALSE),
  ('13', '12_100_12', 'Norte de Santander',          'Cúcuta',            ARRAY['Norte de Santander'],                                    '#D90429', FALSE),
  ('14', '12_100_13', 'Quindío - Risaralda',         'Pereira',           ARRAY['Quindío','Risaralda'],                                   '#C9A227', FALSE),
  ('15', '12_100_14', 'Santander',                   'Bucaramanga',       ARRAY['Santander'],                                             '#E76F51', FALSE),
  ('16', '12_100_15', 'Tolima',                      'Ibagué',            ARRAY['Tolima'],                                                '#2A9D8F', FALSE),
  ('17', '12_100_16', 'Valle del Cauca',             'Cali',              ARRAY['Valle del Cauca'],                                       '#264653', FALSE)
ON CONFLICT (code) DO NOTHING;

-- 2. 5 Roles RBAC Institucionales
INSERT INTO sec.roles (id, code, name, scope, permissions)
VALUES
  (1, 'DOCENTE_CONTRATISTA',    'Docente / Contratista',    'Asignado',    '{"read":true,"upload":true,"review":false,"approve":false,"trd_admin":false,"audit":false}'),
  (2, 'COORDINADOR_TERRITORIAL','Coordinador Territorial',  'Territorial', '{"read":true,"upload":true,"review":true,"approve":false,"trd_admin":false,"audit":false}'),
  (3, 'LIDER_ENTORNOS_VIRTUALES','Líder Entornos Virtuales','Nacional',    '{"read":true,"upload":true,"review":true,"approve":false,"trd_admin":false,"audit":false}'),
  (4, 'ADMIN_DOCUMENTAL',       'Administrador Documental', 'Nacional',    '{"read":true,"upload":true,"review":true,"approve":true,"trd_admin":true,"audit":true}'),
  (5, 'ADMIN_TI',               'Administrador TI',         'Nacional',    '{"read":true,"upload":true,"review":false,"approve":false,"trd_admin":true,"audit":true}')
ON CONFLICT (id) DO NOTHING;

-- 3. Usuarios Iniciales
INSERT INTO sec.users (id, external_ad_id, username, full_name, email, territorial_id)
VALUES
  ('11111111-1111-1111-1111-111111111101', 'AD-ESAP-RGRZON', 'ricardo.grzon', 'Ricardo Grzon Bello', 'ricardo.grzon@esap.edu.co', (SELECT id FROM sec.territorials WHERE code = '01')),
  ('11111111-1111-1111-1111-111111111102', 'AD-ESAP-AMENDEZ', 'ana.mendez',   'Ana Milena Méndez',   'ana.mendez@esap.edu.co',    (SELECT id FROM sec.territorials WHERE code = '02')),
  ('11111111-1111-1111-1111-111111111103', 'AD-ESAP-JCARDOZO', 'juan.cardozo','Juan Pablo Cardozo',  'juan.cardozo@esap.edu.co',  (SELECT id FROM sec.territorials WHERE code = '16')),
  ('11111111-1111-1111-1111-111111111104', 'AD-ESAP-LSALAZAR', 'laura.salazar','Laura Salazar',      'laura.salazar@esap.edu.co', (SELECT id FROM sec.territorials WHERE code = '01'))
ON CONFLICT (username) DO NOTHING;

INSERT INTO sec.user_roles (user_id, role_id, territorial_id)
VALUES
  ('11111111-1111-1111-1111-111111111101', 4, NULL),
  ('11111111-1111-1111-1111-111111111102', 2, (SELECT id FROM sec.territorials WHERE code = '02')),
  ('11111111-1111-1111-1111-111111111103', 1, (SELECT id FROM sec.territorials WHERE code = '16')),
  ('11111111-1111-1111-1111-111111111104', 3, NULL)
ON CONFLICT DO NOTHING;

-- 4. Serie 10 y Subseries TRD (Manual EI-MA-001)
INSERT INTO trd.series (code, name, description)
VALUES ('10', 'Registros Calificados', 'Gestión de creación, renovación, modificación y cierre de Registros Calificados ante el MEN/SACES')
ON CONFLICT (code) DO NOTHING;

INSERT INTO trd.subseries (series_id, code, name, retention_gestion, retention_central, final_disposition, allowed_extensions, requires_pdfa_close)
VALUES
  ((SELECT id FROM trd.series WHERE code = '10'), '10.01', 'Solicitud y Radicación SACES',        5, 10, 'Conservación Total', '.pdf,.docx,.xlsx', TRUE),
  ((SELECT id FROM trd.series WHERE code = '10'), '10.02', 'Condiciones de Calidad Institucional',5, 10, 'Conservación Total', '.pdf,.docx,.xlsx', TRUE),
  ((SELECT id FROM trd.series WHERE code = '10'), '10.03', 'Condiciones de Calidad de Programa',  5, 10, 'Conservación Total', '.pdf,.docx,.xlsx', TRUE),
  ((SELECT id FROM trd.series WHERE code = '10'), '10.04', 'Actos Administrativos MEN',           5, 10, 'Conservación Total', '.pdf',             TRUE),
  ((SELECT id FROM trd.series WHERE code = '10'), '10.05', 'Evidencias y Anexos Curriculares',    5, 10, 'Conservación Total', '.pdf,.docx,.xlsx', TRUE)
ON CONFLICT (code) DO NOTHING;

-- 5. Tipos Documentales por Subserie (Acrónimos de 3 letras para nomenclatura TRD)
INSERT INTO trd.document_types (subseries_id, code_acronym, name, saces_procedure, is_mandatory)
VALUES
  ((SELECT id FROM trd.subseries WHERE code = '10.01'), 'SOL', 'Solicitud de Registro Calificado',  'FV-PT-019', TRUE),
  ((SELECT id FROM trd.subseries WHERE code = '10.01'), 'FOR', 'Formato SACES FV-FO-040',           'FV-FO-040', TRUE),
  ((SELECT id FROM trd.subseries WHERE code = '10.02'), 'DOC', 'Documento Maestro Condiciones',     'FV-PT-019', TRUE),
  ((SELECT id FROM trd.subseries WHERE code = '10.02'), 'INF', 'Informe Técnico de Infraestructura', 'FV-PT-019', TRUE),
  ((SELECT id FROM trd.subseries WHERE code = '10.03'), 'CUR', 'Estructura Curricular y Créditos',  'FV-FO-027', TRUE),
  ((SELECT id FROM trd.subseries WHERE code = '10.03'), 'INV', 'Investigación y Proyección Social', 'FV-PT-019', TRUE),
  ((SELECT id FROM trd.subseries WHERE code = '10.04'), 'RES', 'Resolución MEN de Registro',        'Dec. 1330', TRUE),
  ((SELECT id FROM trd.subseries WHERE code = '10.04'), 'ACT', 'Acta de Pares Académicos',          'FV-PT-019', FALSE),
  ((SELECT id FROM trd.subseries WHERE code = '10.05'), 'AUT', 'Informe de Autoevaluación',         'FV-MO-001', TRUE),
  ((SELECT id FROM trd.subseries WHERE code = '10.05'), 'EVI', 'Evidencias de Soporte Curricular',  'FV-GU-004', FALSE)
ON CONFLICT (subseries_id, code_acronym) DO NOTHING;

-- 6. Factores de Calidad Decreto 1330 / CNA (Pesos suman 100%)
INSERT INTO trd.quality_factors (id, code, name, weight_pct, description)
VALUES
  (1, 'F1', 'Denominación del programa',          8,  'Coherencia con nivel de formación, campo amplio SNIES y perfil profesional.'),
  (2, 'F2', 'Justificación del programa',        10,  'Pertinencia territorial, estudio de demanda laboral y diferenciadores ESAP.'),
  (3, 'F3', 'Aspectos curriculares',             15,  'Resultados de aprendizaje, plan de estudios, créditos y microcurrículos FV-FO-027.'),
  (4, 'F4', 'Organización de actividades',       10,  'Tiempos de acompañamiento directo, trabajo independiente y prácticas.'),
  (5, 'F5', 'Investigación, innovación y art.',  12,  'Grupos categorizados, semilleros y productos de conocimiento público.'),
  (6, 'F6', 'Relación con el sector externo',     8,  'Convenios con entidades territoriales y proyectos de extensión.'),
  (7, 'F7', 'Profesores y planta docente',       15,  'Escalafón, formación posgradual, dedicación y vinculación vigente.'),
  (8, 'F8', 'Medios educativos',                 12,  'Recursos bibliográficos, laboratorios, plataformas LMS y entornos virtuales.'),
  (9, 'F9', 'Infraestructura física y tecnol.',  10,  'Aulas, conectividad, accesibilidad y sedes territoriales habilitadas.')
ON CONFLICT (id) DO NOTHING;

-- 7. 16 Programas Académicos Oficiales ESAP (Catálogo SNIES)
INSERT INTO doc.academic_programs (snies_code, name, education_level, modality, territorial_id, rc_resolution, rc_expiration_date, high_quality_status, progress_pct)
VALUES
  ('110542', 'Administración Pública Territorial (APT)',                 'Pregrado',        'A Distancia', (SELECT id FROM sec.territorials WHERE code = '01'), 'Res. 018421 de 2019', '2026-10-15', 'Proceso CNA 61%',       91),
  ('102833', 'Administración Pública',                                   'Pregrado',        'Presencial',  (SELECT id FROM sec.territorials WHERE code = '01'), 'Res. 012045 de 2020', '2027-06-30', 'Acreditado Alta Cal.',  94),
  ('106218', 'Especialización en Gestión Pública',                       'Especialización', 'Virtual',     (SELECT id FROM sec.territorials WHERE code = '02'), 'Res. 009314 de 2019', '2026-08-20', 'Elegible CNA',          78),
  ('107415', 'Maestría en Administración Pública',                       'Maestría',        'Presencial',  (SELECT id FROM sec.territorials WHERE code = '16'), 'Res. 004120 de 2021', '2028-03-11', 'Acreditado Alta Cal.',  84),
  ('108910', 'Especialización en Proyectos de Desarrollo',               'Especialización', 'A Distancia', (SELECT id FROM sec.territorials WHERE code = '15'), 'Res. 007821 de 2019', '2026-06-12', 'Elegible CNA',          69),
  ('109320', 'Especialización en Derechos Humanos',                      'Especialización', 'Virtual',     (SELECT id FROM sec.territorials WHERE code = '17'), 'Res. 015402 de 2022', '2029-09-18', 'Sin iniciar',           62),
  ('104512', 'Especialización en Finanzas Públicas',                     'Especialización', 'Presencial',  (SELECT id FROM sec.territorials WHERE code = '03'), 'Res. 011230 de 2021', '2028-05-04', 'Elegible CNA',          75),
  ('105889', 'Especialización en Gestión de la Innovación Territorial',  'Especialización', 'Virtual',     (SELECT id FROM sec.territorials WHERE code = '04'), 'Res. 006540 de 2020', '2027-07-19', 'Sin iniciar',           71),
  ('109901', 'Maestría en Derechos Humanos y D.I.H.',                    'Maestría',        'Presencial',  (SELECT id FROM sec.territorials WHERE code = '05'), 'Res. 013900 de 2021', '2028-11-22', 'Autoevaluación CNA',    82),
  ('111204', 'Especialización en Gerencia Hospitalaria Pública',         'Especialización', 'A Distancia', (SELECT id FROM sec.territorials WHERE code = '06'), 'Res. 005112 de 2020', '2027-04-30', 'Elegible CNA',          74),
  ('111845', 'Especialización en Alta Dirección del Estado',             'Especialización', 'Presencial',  (SELECT id FROM sec.territorials WHERE code = '01'), 'Res. 019002 de 2021', '2028-12-01', 'Acreditado Alta Cal.',  96),
  ('112309', 'Maestría en Políticas Públicas',                           'Maestría',        'Virtual',     (SELECT id FROM sec.territorials WHERE code = '09'), 'Res. 008430 de 2022', '2029-04-14', 'Elegible CNA',          79),
  ('113018', 'Especialización en Control Interno y Auditoría',           'Especialización', 'Virtual',     (SELECT id FROM sec.territorials WHERE code = '11'), 'Res. 003218 de 2019', '2026-05-25', 'En riesgo vencimiento', 56),
  ('113677', 'Especialización en Planeación Urbana y Regional',          'Especialización', 'A Distancia', (SELECT id FROM sec.territorials WHERE code = '12'), 'Res. 010774 de 2021', '2028-08-09', 'Elegible CNA',          73),
  ('114205', 'Maestría en Gobierno Territorial',                         'Maestría',        'A Distancia', (SELECT id FROM sec.territorials WHERE code = '13'), 'Res. 014320 de 2023', '2030-02-28', 'Sin iniciar',           67),
  ('114890', 'Especialización en Contratación Estatal',                  'Especialización', 'Virtual',     (SELECT id FROM sec.territorials WHERE code = '10'), 'Res. 017511 de 2022', '2029-10-10', 'Elegible CNA',          81)
ON CONFLICT (snies_code) DO NOTHING;

-- 8. Contratos CPS Iniciales
INSERT INTO sec.contractor_assignments (user_id, contract_number, object_summary, territorial_id, program_snies, start_date, end_date)
VALUES
  ('11111111-1111-1111-1111-111111111103', 'CPS-2026-0418', 'Consolidación documental Condiciones F3 y F7 APT Tolima', (SELECT id FROM sec.territorials WHERE code = '16'), '110542', '2026-01-15', '2026-12-15'),
  ('11111111-1111-1111-1111-111111111102', 'CPS-2026-0192', 'Acompañamiento técnico Autoevaluación Especialización Gestión Pública', (SELECT id FROM sec.territorials WHERE code = '02'), '106218', '2026-02-01', '2026-11-30')
ON CONFLICT (contract_number) DO NOTHING;

-- 9. Expediente Principal y Registro Génesis de Auditoría
INSERT INTO doc.expedientes (
    id, code, program_id, territorial_id, series_id, process_type, status, current_stage,
    due_date, relative_folder_path, created_by_user_id
)
VALUES (
    '22222222-2222-2222-2222-222222222201',
    'EXP-2026-01-110542',
    (SELECT id FROM doc.academic_programs WHERE snies_code = '110542'),
    (SELECT id FROM sec.territorials WHERE code = '01'),
    (SELECT id FROM trd.series WHERE code = '10'),
    'Renovación RC',
    'EnRevision',
    3,
    '2026-10-15',
    '01_Central/110542_APT/10_RegistrosCalificados',
    '11111111-1111-1111-1111-111111111101'
)
ON CONFLICT (code) DO NOTHING;

INSERT INTO aud.audit_log_entries (
    event_id, timestamp_utc, actor_user_id, actor_username, actor_role, territorial_code,
    action_code, target_entity, target_id, detail_summary, file_sha256,
    previous_entry_hash, entry_hash
)
VALUES (
    '33333333-3333-3333-3333-333333333301',
    TIMESTAMPTZ '2026-01-15 08:00:00+00',
    '11111111-1111-1111-1111-111111111101',
    'ricardo.grzon',
    'Administrador Documental',
    '01',
    'GENESIS_CADENA_AUDITORIA',
    'System',
    'SGDRC-ESAP-2026',
    'Inicialización de cadena criptográfica SHA-256 Append-Only (Acuerdo AGN 042)',
    NULL,
    REPEAT('0', 64),
    ENCODE(
        DIGEST(
            CONCAT(
                '33333333-3333-3333-3333-333333333301', '|',
                '2026-01-15T08:00:00.000000Z', '|',
                'ricardo.grzon', '|',
                'GENESIS_CADENA_AUDITORIA', '|',
                'SGDRC-ESAP-2026', '|',
                '', '|',
                REPEAT('0', 64)
            ),
            'sha256'
        ),
        'hex'
    )
)
ON CONFLICT (event_id) DO NOTHING;

COMMIT;
