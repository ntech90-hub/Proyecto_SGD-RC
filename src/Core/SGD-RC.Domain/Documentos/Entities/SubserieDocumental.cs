using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Domain.Documentos.Entities
{
    public class SubserieDocumental
    {
        public Guid Id { get; set; }
        public required string Codigo { get; set; } // Ej: "10.02"
        public required string Nombre { get; set; } // Ej: "Actas de Comité Curricular"

        public Guid SerieId { get; set; }
        public SerieDocumental Serie { get; set; } = null!;

        public ICollection<TipoDocumental> TiposDocumentales { get; set; } = [];
        public ICollection<AsignacionTrd> AsignacionesTrd { get; set; } = [];
    }
}
