using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Domain.Documentos.Entities
{
    public enum EstadoExpediente
    {
        Abierto = 1,
        Cerrado = 2,
        TransferidoCentral = 3,
        DisposicionEjecutada = 4
    }

    public class Expediente
    {
        public Guid Id { get; set; }
        public required string CodigoExpediente { get; set; } // Ej: "100.20-10.02-2026-0001"
        public required string Asunto { get; set; }
        public DateOnly FechaApertura { get; set; }
        public DateOnly? FechaCierre { get; set; } // El conteo de retención inicia a partir de esta fecha
        public EstadoExpediente Estado { get; set; } = EstadoExpediente.Abierto;

        public Guid AsignacionTrdId { get; set; }
        public AsignacionTrd AsignacionTrd { get; set; } = null!;

        public ICollection<DocumentoElectronico> Documentos { get; set; } = [];

        // Propiedad calculada de dominio para alertas de transferencia primaria
        public DateOnly? FechaTransferenciaCentral =>
            FechaCierre?.AddYears(AsignacionTrd.RetencionArchivoGestionAnios);
    }
}
