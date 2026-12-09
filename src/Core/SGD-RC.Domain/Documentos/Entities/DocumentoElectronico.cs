using System;
using System.Collections.Generic;
using System.Text;

namespace SGD_RC.Domain.Documentos.Entities
{
    public class DocumentoElectronico
    {
        public Guid Id { get; set; }
        public required string NombreArchivo { get; set; }
        public required string RutaAlmacenamiento { get; set; }
        public required string HashSha256 { get; set; } // Garantía de autenticidad e inmutabilidad
        public long TamanoBytes { get; set; }
        public int NumeroFolio { get; set; }
        public DateTime FechaIncorporacionUtc { get; set; } = DateTime.UtcNow;

        public Guid ExpedienteId { get; set; }
        public Expediente Expediente { get; set; } = null!;

        public Guid TipoDocumentalId { get; set; }
        public TipoDocumental TipoDocumental { get; set; } = null!;
    }
}
