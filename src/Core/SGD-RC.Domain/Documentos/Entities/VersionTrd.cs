using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Domain.Documentos.Entities
{
    public class VersionTrd
    {
        public Guid Id { get; set; }
        public required string CodigoVersion { get; set; } // Ej: "TRD-2026-V1"
        public required string ActoAdministrativo { get; set; } // Ej: "Resolución No. 045 de 2026"
        public DateOnly FechaAprobacion { get; set; }
        public bool Vigente { get; set; }

        public ICollection<AsignacionTrd> Asignaciones { get; set; } = [];
    }
}
