using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Domain.Documentos.Entities
{
    public enum DisposicionFinalTipo
    {
        ConservacionTotal = 1, // CT
        Eliminacion = 2,       // E
        MedioTecnologico = 3,  // M / Digitalización
        Seleccion = 4          // S
    }

    public class AsignacionTrd
    {
        public Guid Id { get; set; }

        public Guid VersionTrdId { get; set; }
        public VersionTrd VersionTrd { get; set; } = null!;

        public Guid DependenciaId { get; set; }
        public Dependencia Dependencia { get; set; } = null!;

        public Guid SerieId { get; set; }
        public SerieDocumental Serie { get; set; } = null!;

        // Es anulable porque en la normatividad AGN existen series simples (sin subserie)
        public Guid? SubserieId { get; set; }
        public SubserieDocumental? Subserie { get; set; }

        // Tiempos de retención en años
        public int RetencionArchivoGestionAnios { get; set; }
        public int RetencionArchivoCentralAnios { get; set; }

        public DisposicionFinalTipo DisposicionFinal { get; set; }
        public required string Procedimiento { get; set; } // Justificación técnica de la disposición

        public ICollection<Expediente> Expedientes { get; set; } = [];
    }
}