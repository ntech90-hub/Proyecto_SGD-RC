using Microsoft.EntityFrameworkCore;
using SGD_RC.Domain.Abstractions;
using SGD_RC.Domain.Documentos.Entities;

namespace SGD_RC.Infrastructure.Persistence.WriteDb;

public sealed class SgdrcWriteDbContext(DbContextOptions<SgdrcWriteDbContext> options)
    : DbContext(options), IUnitOfWork
{
    public DbSet<DocumentoExpediente> Documentos => Set<DocumentoExpediente>();
    public DbSet<PistaAuditoria> PistasAuditoria => Set<PistaAuditoria>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<DocumentoExpediente>(builder =>
        {
            builder.ToTable("DocumentosExpediente");
            builder.HasKey(x => x.Id);
            builder.Property(x => x.CodigoTrd).HasMaxLength(80).IsRequired();

            builder.OwnsOne(x => x.VersionActual, v =>
            {
                v.Property(p => p.Major).HasColumnName("VersionMayor");
                v.Property(p => p.Minor).HasColumnName("VersionMenor");
            });

            builder.OwnsOne(x => x.BloqueoActivo, b =>
            {
                b.Property(p => p.LockedByUser).HasColumnName("BloqueadoPor").HasMaxLength(100);
                b.Property(p => p.LockedAtUtc).HasColumnName("BloqueadoEnUtc");
            });

            builder.HasMany(x => x.Versiones).WithOne().HasForeignKey(x => x.DocumentoId);
            builder.HasMany(x => x.Observaciones).WithOne().HasForeignKey(x => x.DocumentoId);
        });

        modelBuilder.Entity<HistorialVersion>(builder =>
        {
            builder.ToTable("DocumentoVersiones");
            builder.HasKey(x => x.Id);
            builder.Property(x => x.HashSha256).HasMaxLength(64).IsRequired();

            builder.OwnsOne(x => x.Version, v =>
            {
                v.Property(p => p.Major).HasColumnName("VersionMayor");
                v.Property(p => p.Minor).HasColumnName("VersionMenor");
            });
        });

        modelBuilder.Entity<ObservacionRevision>(builder =>
        {
            builder.ToTable("ObservacionesRevision");
            builder.HasKey(x => x.Id);
        });

        modelBuilder.Entity<PistaAuditoria>(builder =>
        {
            builder.ToTable("AuditoriaPistas");
            builder.HasKey(x => x.Id);
            builder.Property(x => x.Accion).HasMaxLength(50).IsRequired();
            builder.Property(x => x.Usuario).HasMaxLength(120).IsRequired();
            builder.Property(x => x.DireccionIp).HasMaxLength(45).IsRequired();
        });
    }
}

public sealed record PistaAuditoria(
    Guid Id,
    string Accion,
    string EntidadId,
    string Usuario,
    string DireccionIp,
    string DetalleJson,
    DateTime FechaUtc);