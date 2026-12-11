using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SGDRC.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialSqlite : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "aud_audit_log_entries",
                columns: table => new
                {
                    sequence_id = table.Column<long>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    event_id = table.Column<Guid>(type: "TEXT", nullable: false),
                    timestamp_utc = table.Column<long>(type: "INTEGER", nullable: false),
                    actor_user_id = table.Column<Guid>(type: "TEXT", nullable: true),
                    actor_username = table.Column<string>(type: "TEXT", maxLength: 80, nullable: false),
                    actor_role = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                    territorial_code = table.Column<string>(type: "TEXT", maxLength: 8, nullable: true),
                    action_code = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                    target_entity = table.Column<string>(type: "TEXT", maxLength: 80, nullable: false),
                    target_id = table.Column<string>(type: "TEXT", maxLength: 255, nullable: false),
                    detail_summary = table.Column<string>(type: "TEXT", nullable: false),
                    file_sha256 = table.Column<string>(type: "TEXT", maxLength: 64, nullable: true),
                    ip_address = table.Column<string>(type: "TEXT", maxLength: 64, nullable: true),
                    previous_entry_hash = table.Column<string>(type: "TEXT", maxLength: 64, nullable: false),
                    entry_hash = table.Column<string>(type: "TEXT", maxLength: 64, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_aud_audit_log_entries", x => x.sequence_id);
                });

            migrationBuilder.CreateTable(
                name: "doc_academic_programs",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "TEXT", nullable: false),
                    snies_code = table.Column<string>(type: "TEXT", maxLength: 20, nullable: false),
                    name = table.Column<string>(type: "TEXT", maxLength: 240, nullable: false),
                    education_level = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                    modality = table.Column<string>(type: "TEXT", maxLength: 40, nullable: false),
                    territorial_id = table.Column<short>(type: "INTEGER", nullable: false),
                    rc_resolution = table.Column<string>(type: "TEXT", maxLength: 60, nullable: true),
                    rc_expiration_date = table.Column<DateOnly>(type: "TEXT", nullable: true),
                    high_quality_status = table.Column<string>(type: "TEXT", maxLength: 80, nullable: false),
                    progress_pct = table.Column<short>(type: "INTEGER", nullable: false),
                    credits = table.Column<int>(type: "INTEGER", nullable: false),
                    duration_semesters = table.Column<int>(type: "INTEGER", nullable: false),
                    title_awarded = table.Column<string>(type: "TEXT", maxLength: 220, nullable: false),
                    city = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                    admission_period = table.Column<string>(type: "TEXT", maxLength: 40, nullable: false),
                    created_year = table.Column<string>(type: "TEXT", maxLength: 10, nullable: false),
                    knowledge_area = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_doc_academic_programs", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "doc_expedientes",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "TEXT", nullable: false),
                    code = table.Column<string>(type: "TEXT", maxLength: 40, nullable: false),
                    program_id = table.Column<Guid>(type: "TEXT", nullable: false),
                    territorial_id = table.Column<short>(type: "INTEGER", nullable: false),
                    series_id = table.Column<short>(type: "INTEGER", nullable: false),
                    process_type = table.Column<string>(type: "TEXT", maxLength: 40, nullable: false),
                    status = table.Column<string>(type: "TEXT", maxLength: 40, nullable: false),
                    current_stage = table.Column<short>(type: "INTEGER", nullable: false),
                    saces_radicado = table.Column<string>(type: "TEXT", maxLength: 60, nullable: true),
                    saces_radicado_date = table.Column<DateOnly>(type: "TEXT", nullable: true),
                    due_date = table.Column<DateOnly>(type: "TEXT", nullable: true),
                    closed_at_utc = table.Column<long>(type: "INTEGER", nullable: true),
                    closed_by_user_id = table.Column<Guid>(type: "TEXT", nullable: true),
                    relative_folder_path = table.Column<string>(type: "TEXT", maxLength: 300, nullable: false),
                    created_by_user_id = table.Column<Guid>(type: "TEXT", nullable: false),
                    created_at_utc = table.Column<long>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_doc_expedientes", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "doc_legacy_migration_items",
                columns: table => new
                {
                    id = table.Column<string>(type: "TEXT", maxLength: 32, nullable: false),
                    filename = table.Column<string>(type: "TEXT", maxLength: 255, nullable: false),
                    source_path = table.Column<string>(type: "TEXT", maxLength: 300, nullable: false),
                    size_label = table.Column<string>(type: "TEXT", maxLength: 32, nullable: false),
                    default_expediente_code = table.Column<string>(type: "TEXT", maxLength: 40, nullable: false),
                    default_subseries_code = table.Column<string>(type: "TEXT", maxLength: 80, nullable: false),
                    is_migrated = table.Column<bool>(type: "INTEGER", nullable: false),
                    migrated_document_id = table.Column<Guid>(type: "TEXT", nullable: true),
                    migrated_at_utc = table.Column<long>(type: "INTEGER", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_doc_legacy_migration_items", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "sec_contractor_assignments",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "TEXT", nullable: false),
                    user_id = table.Column<Guid>(type: "TEXT", nullable: false),
                    contract_number = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                    object_summary = table.Column<string>(type: "TEXT", maxLength: 300, nullable: false),
                    territorial_id = table.Column<short>(type: "INTEGER", nullable: false),
                    program_snies = table.Column<string>(type: "TEXT", maxLength: 20, nullable: true),
                    start_date = table.Column<DateOnly>(type: "TEXT", nullable: false),
                    end_date = table.Column<DateOnly>(type: "TEXT", nullable: false),
                    is_revoked = table.Column<bool>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_sec_contractor_assignments", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "sec_roles",
                columns: table => new
                {
                    id = table.Column<short>(type: "INTEGER", nullable: false),
                    code = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                    name = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                    scope = table.Column<string>(type: "TEXT", maxLength: 32, nullable: false),
                    permissions = table.Column<string>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_sec_roles", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "sec_territorials",
                columns: table => new
                {
                    id = table.Column<short>(type: "INTEGER", nullable: false),
                    code = table.Column<string>(type: "TEXT", maxLength: 4, nullable: false),
                    manual_dependency = table.Column<string>(type: "TEXT", maxLength: 16, nullable: false),
                    name = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                    headquarters_city = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                    department_names = table.Column<string>(type: "TEXT", nullable: false),
                    hex_color = table.Column<string>(type: "TEXT", maxLength: 7, nullable: false),
                    is_central = table.Column<bool>(type: "INTEGER", nullable: false),
                    is_active = table.Column<bool>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_sec_territorials", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "sec_users",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "TEXT", nullable: false),
                    external_ad_id = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                    username = table.Column<string>(type: "TEXT", maxLength: 80, nullable: false),
                    full_name = table.Column<string>(type: "TEXT", maxLength: 160, nullable: false),
                    email = table.Column<string>(type: "TEXT", maxLength: 180, nullable: false),
                    territorial_id = table.Column<short>(type: "INTEGER", nullable: true),
                    is_active = table.Column<bool>(type: "INTEGER", nullable: false),
                    last_login_utc = table.Column<long>(type: "INTEGER", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_sec_users", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "trd_quality_factors",
                columns: table => new
                {
                    id = table.Column<short>(type: "INTEGER", nullable: false),
                    code = table.Column<string>(type: "TEXT", maxLength: 8, nullable: false),
                    name = table.Column<string>(type: "TEXT", maxLength: 160, nullable: false),
                    weight_pct = table.Column<short>(type: "INTEGER", nullable: false),
                    description = table.Column<string>(type: "TEXT", maxLength: 400, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_trd_quality_factors", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "trd_series",
                columns: table => new
                {
                    id = table.Column<short>(type: "INTEGER", nullable: false),
                    code = table.Column<string>(type: "TEXT", maxLength: 10, nullable: false),
                    name = table.Column<string>(type: "TEXT", maxLength: 160, nullable: false),
                    description = table.Column<string>(type: "TEXT", maxLength: 500, nullable: true),
                    is_active = table.Column<bool>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_trd_series", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "doc_document_records",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "TEXT", nullable: false),
                    expediente_id = table.Column<Guid>(type: "TEXT", nullable: false),
                    subseries_id = table.Column<short>(type: "INTEGER", nullable: false),
                    document_type_id = table.Column<short>(type: "INTEGER", nullable: false),
                    factor_id = table.Column<short>(type: "INTEGER", nullable: true),
                    folio_number = table.Column<int>(type: "INTEGER", nullable: false),
                    official_filename = table.Column<string>(type: "TEXT", maxLength: 255, nullable: false),
                    original_filename = table.Column<string>(type: "TEXT", maxLength: 255, nullable: false),
                    title = table.Column<string>(type: "TEXT", maxLength: 240, nullable: false),
                    status = table.Column<string>(type: "TEXT", maxLength: 40, nullable: false),
                    current_major_version = table.Column<int>(type: "INTEGER", nullable: false),
                    current_minor_version = table.Column<int>(type: "INTEGER", nullable: false),
                    current_version_tag = table.Column<string>(type: "TEXT", maxLength: 16, nullable: false),
                    locked_by_user_id = table.Column<Guid>(type: "TEXT", nullable: true),
                    lock_expires_at_utc = table.Column<long>(type: "INTEGER", nullable: true),
                    is_legacy_migrated = table.Column<bool>(type: "INTEGER", nullable: false),
                    created_by_user_id = table.Column<Guid>(type: "TEXT", nullable: false),
                    created_at_utc = table.Column<long>(type: "INTEGER", nullable: false),
                    updated_at_utc = table.Column<long>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_doc_document_records", x => x.id);
                    table.ForeignKey(
                        name: "FK_doc_document_records_doc_expedientes_expediente_id",
                        column: x => x.expediente_id,
                        principalTable: "doc_expedientes",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "sec_user_roles",
                columns: table => new
                {
                    user_id = table.Column<Guid>(type: "TEXT", nullable: false),
                    role_id = table.Column<short>(type: "INTEGER", nullable: false),
                    territorial_id = table.Column<short>(type: "INTEGER", nullable: true),
                    assigned_at_utc = table.Column<long>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_sec_user_roles", x => new { x.user_id, x.role_id });
                    table.ForeignKey(
                        name: "FK_sec_user_roles_sec_roles_role_id",
                        column: x => x.role_id,
                        principalTable: "sec_roles",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_sec_user_roles_sec_users_user_id",
                        column: x => x.user_id,
                        principalTable: "sec_users",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "trd_subseries",
                columns: table => new
                {
                    id = table.Column<short>(type: "INTEGER", nullable: false),
                    series_id = table.Column<short>(type: "INTEGER", nullable: false),
                    code = table.Column<string>(type: "TEXT", maxLength: 16, nullable: false),
                    name = table.Column<string>(type: "TEXT", maxLength: 200, nullable: false),
                    retention_gestion = table.Column<short>(type: "INTEGER", nullable: false),
                    retention_central = table.Column<short>(type: "INTEGER", nullable: false),
                    final_disposition = table.Column<string>(type: "TEXT", maxLength: 60, nullable: false),
                    allowed_extensions = table.Column<string>(type: "TEXT", maxLength: 80, nullable: false),
                    requires_pdfa_close = table.Column<bool>(type: "INTEGER", nullable: false),
                    is_active = table.Column<bool>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_trd_subseries", x => x.id);
                    table.ForeignKey(
                        name: "FK_trd_subseries_trd_series_series_id",
                        column: x => x.series_id,
                        principalTable: "trd_series",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "doc_document_comments",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "TEXT", nullable: false),
                    document_record_id = table.Column<Guid>(type: "TEXT", nullable: false),
                    document_version_id = table.Column<Guid>(type: "TEXT", nullable: true),
                    author_user_id = table.Column<Guid>(type: "TEXT", nullable: false),
                    author_role_name = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                    comment_type = table.Column<string>(type: "TEXT", maxLength: 40, nullable: false),
                    body = table.Column<string>(type: "TEXT", nullable: false),
                    created_at_utc = table.Column<long>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_doc_document_comments", x => x.id);
                    table.ForeignKey(
                        name: "FK_doc_document_comments_doc_document_records_document_record_id",
                        column: x => x.document_record_id,
                        principalTable: "doc_document_records",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "doc_document_versions",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "TEXT", nullable: false),
                    document_record_id = table.Column<Guid>(type: "TEXT", nullable: false),
                    major_version = table.Column<int>(type: "INTEGER", nullable: false),
                    minor_version = table.Column<int>(type: "INTEGER", nullable: false),
                    version_tag = table.Column<string>(type: "TEXT", maxLength: 16, nullable: false),
                    relative_unc_path = table.Column<string>(type: "TEXT", maxLength: 500, nullable: false),
                    file_extension = table.Column<string>(type: "TEXT", maxLength: 16, nullable: false),
                    mime_type = table.Column<string>(type: "TEXT", maxLength: 120, nullable: false),
                    file_size_bytes = table.Column<long>(type: "INTEGER", nullable: false),
                    sha256_hash = table.Column<string>(type: "TEXT", fixedLength: true, maxLength: 64, nullable: false),
                    is_pdfa_compliant = table.Column<bool>(type: "INTEGER", nullable: false),
                    review_observation = table.Column<string>(type: "TEXT", nullable: true),
                    uploaded_by_user_id = table.Column<Guid>(type: "TEXT", nullable: false),
                    uploaded_at_utc = table.Column<long>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_doc_document_versions", x => x.id);
                    table.ForeignKey(
                        name: "FK_doc_document_versions_doc_document_records_document_record_id",
                        column: x => x.document_record_id,
                        principalTable: "doc_document_records",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "trd_document_types",
                columns: table => new
                {
                    id = table.Column<short>(type: "INTEGER", nullable: false),
                    subseries_id = table.Column<short>(type: "INTEGER", nullable: false),
                    code_acronym = table.Column<string>(type: "TEXT", maxLength: 12, nullable: false),
                    name = table.Column<string>(type: "TEXT", maxLength: 180, nullable: false),
                    saces_procedure = table.Column<string>(type: "TEXT", maxLength: 80, nullable: true),
                    is_mandatory = table.Column<bool>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_trd_document_types", x => x.id);
                    table.ForeignKey(
                        name: "FK_trd_document_types_trd_subseries_subseries_id",
                        column: x => x.subseries_id,
                        principalTable: "trd_subseries",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_doc_document_comments_document_record_id",
                table: "doc_document_comments",
                column: "document_record_id");

            migrationBuilder.CreateIndex(
                name: "IX_doc_document_records_expediente_id",
                table: "doc_document_records",
                column: "expediente_id");

            migrationBuilder.CreateIndex(
                name: "IX_doc_document_versions_document_record_id",
                table: "doc_document_versions",
                column: "document_record_id");

            migrationBuilder.CreateIndex(
                name: "IX_sec_user_roles_role_id",
                table: "sec_user_roles",
                column: "role_id");

            migrationBuilder.CreateIndex(
                name: "IX_trd_document_types_subseries_id",
                table: "trd_document_types",
                column: "subseries_id");

            migrationBuilder.CreateIndex(
                name: "IX_trd_subseries_series_id",
                table: "trd_subseries",
                column: "series_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "aud_audit_log_entries");

            migrationBuilder.DropTable(
                name: "doc_academic_programs");

            migrationBuilder.DropTable(
                name: "doc_document_comments");

            migrationBuilder.DropTable(
                name: "doc_document_versions");

            migrationBuilder.DropTable(
                name: "doc_legacy_migration_items");

            migrationBuilder.DropTable(
                name: "sec_contractor_assignments");

            migrationBuilder.DropTable(
                name: "sec_territorials");

            migrationBuilder.DropTable(
                name: "sec_user_roles");

            migrationBuilder.DropTable(
                name: "trd_document_types");

            migrationBuilder.DropTable(
                name: "trd_quality_factors");

            migrationBuilder.DropTable(
                name: "doc_document_records");

            migrationBuilder.DropTable(
                name: "sec_roles");

            migrationBuilder.DropTable(
                name: "sec_users");

            migrationBuilder.DropTable(
                name: "trd_subseries");

            migrationBuilder.DropTable(
                name: "doc_expedientes");

            migrationBuilder.DropTable(
                name: "trd_series");
        }
    }
}
