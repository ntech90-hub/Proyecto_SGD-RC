using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Domain.Documentos.Entities
{
    public class Dependencia
    {
        public Guid Id { get; set; }
        public required string CodigoOficinaProductora { get; set; } // Ej: "100.20"
        public required string Nombre { get; set; }
        public bool Activa { get; set; } = true;

        public Guid? DependenciaPadreId { get; set; }
        public Dependencia? DependenciaPadre { get; set; }
        public ICollection<Dependencia> Subdependencias { get; set; } = [];
        public ICollection<AsignacionTrd> AsignacionesTrd { get; set; } = [];
    }
}
