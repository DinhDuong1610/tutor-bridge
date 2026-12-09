package com.tutorbridge;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/**
 * V23 (TB-326, Đính on 09/12/2026): a material version keeps its upload ticket (expiry at most 60 s, F04
 * TX07), the file name and the tutor's basis for sharing it, as createMaterialUpload receives them.
 *
 * <p>Rows are written as the superuser with {@code session_replication_role = replica}, which skips foreign
 * keys and triggers but not CHECK or NOT NULL, so the test needs no class and checks only what V23 adds.
 * Each test rolls back.
 */
class MaterialUploadTicketMigrationTest extends IntegrationTest {

    private static final String CHECK_VIOLATION = "23514";
    private static final String NOT_NULL_VIOLATION = "23502";

    private Connection admin;

    @BeforeEach
    void open() throws SQLException {
        admin = DriverManager.getConnection(
                PostgresTestSupport.POSTGRES.getJdbcUrl(),
                PostgresTestSupport.POSTGRES.getUsername(),
                PostgresTestSupport.POSTGRES.getPassword());
        admin.setAutoCommit(false);
        try (Statement statement = admin.createStatement()) {
            statement.execute("set local search_path = tutorbridge, public");
            statement.execute("set local session_replication_role = replica");
        }
    }

    @AfterEach
    void close() throws SQLException {
        admin.rollback();
        admin.close();
    }

    private void insert(String expiresAfter, String filename, String permissionBasis) throws SQLException {
        UUID id = UUID.randomUUID();
        try (Statement statement = admin.createStatement()) {
            statement.execute("savepoint row");
            try {
                statement.execute("""
                        insert into material_versions(id, material_id, class_id, version, object_key, media_type,
                                                      size_bytes, sha256, state, created_at, expires_at, filename,
                                                      permission_basis)
                        values ('%s', '%s', '%s', 1, '%s', 'application/pdf', 10, '%s', 'UPLOADING',
                                now(), %s, %s, %s)"""
                        .formatted(id, UUID.randomUUID(), UUID.randomUUID(), "materials/" + id, "0".repeat(64),
                                expiresAfter == null ? "null" : "now() + interval '" + expiresAfter + "'",
                                filename == null ? "null" : "'" + filename + "'",
                                permissionBasis == null ? "null" : "'" + permissionBasis + "'"));
            } catch (SQLException e) {
                statement.execute("rollback to savepoint row");
                throw e;
            }
        }
    }

    @Test
    void a_ticket_of_sixty_seconds_with_name_and_basis_is_stored() throws SQLException {
        insert("60 seconds", "bai-1.pdf", "Tài liệu tôi tự soạn");
        insert("1 second", "bai-2.pdf", "Tài liệu tôi tự soạn");

        assertThat(jdbc.sql("select count(*) from information_schema.columns where table_schema = 'tutorbridge'"
                        + " and table_name = 'material_versions'"
                        + " and column_name in ('created_at', 'expires_at', 'filename', 'permission_basis')"
                        + " and is_nullable = 'NO'")
                .query(Integer.class).single()).isEqualTo(4);
    }

    @Test
    void a_ticket_longer_than_sixty_seconds_or_already_expired_is_refused() {
        assertThatThrownBy(() -> insert("61 seconds", "bai.pdf", "Tự soạn"))
                .isInstanceOf(SQLException.class)
                .extracting(e -> ((SQLException) e).getSQLState()).isEqualTo(CHECK_VIOLATION);
        assertThatThrownBy(() -> insert("0 seconds", "bai.pdf", "Tự soạn"))
                .isInstanceOf(SQLException.class)
                .extracting(e -> ((SQLException) e).getSQLState()).isEqualTo(CHECK_VIOLATION);
    }

    @Test
    void a_version_needs_a_ticket_a_name_and_a_basis() {
        assertThatThrownBy(() -> insert(null, "bai.pdf", "Tự soạn"))
                .extracting(e -> ((SQLException) e).getSQLState()).isEqualTo(NOT_NULL_VIOLATION);
        assertThatThrownBy(() -> insert("30 seconds", null, "Tự soạn"))
                .extracting(e -> ((SQLException) e).getSQLState()).isEqualTo(NOT_NULL_VIOLATION);
        assertThatThrownBy(() -> insert("30 seconds", "bai.pdf", null))
                .extracting(e -> ((SQLException) e).getSQLState()).isEqualTo(NOT_NULL_VIOLATION);
    }

    @Test
    void the_creation_time_has_no_database_default() {
        // The app writes created_at and expires_at from one Clock (review on #350): no silent now().
        assertThat(jdbc.sql("select column_default from information_schema.columns where table_schema = 'tutorbridge'"
                        + " and table_name = 'material_versions' and column_name = 'created_at'")
                .query(String.class).optional()).isEmpty();
    }

    @Test
    void a_blank_name_or_basis_is_refused() {
        assertThatThrownBy(() -> insert("30 seconds", "   ", "Tự soạn"))
                .extracting(e -> ((SQLException) e).getSQLState()).isEqualTo(CHECK_VIOLATION);
        assertThatThrownBy(() -> insert("30 seconds", "bai.pdf", " "))
                .extracting(e -> ((SQLException) e).getSQLState()).isEqualTo(CHECK_VIOLATION);
    }
}
