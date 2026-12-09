using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Domain.Documentos.Entities
{
    public class SerieDocumental
    {
        public Guid Id { get; set; }
        public required string Codigo { get; set; } // Ej: "10"
        public required string Nombre { get; set; } // Ej: "ACTAS"
        public string? Descripcion { get; set; }

        public ICollection<SubserieDocumental> Subseries { get; set; } = [];
        public ICollection<AsignacionTrd> AsignacionesTrd { get; set; } = [];
    }
}
