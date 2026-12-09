using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Domain.Documentos.Entities
{
    public class TipoDocumental
    {
        public Guid Id { get; set; }
        public required string Nombre { get; set; } // Ej: "Convocatoria", "Lista de Asistencia", "Acta Firmada"
        public string Soporte { get; set; } = "Electrónico"; // Físico, Electrónico, Híbrido
        public int OrdenFoliado { get; set; }
        public bool EsObligatorio { get; set; }

        public Guid SubserieId { get; set; }
        public SubserieDocumental Subserie { get; set; } = null!;
    }
}
