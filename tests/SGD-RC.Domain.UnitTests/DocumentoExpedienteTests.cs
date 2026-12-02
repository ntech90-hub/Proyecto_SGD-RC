using SGD_RC.Domain.Documentos.Entities;
using SGD_RC.Domain.Documentos.ValueObjects;
using Xunit;

namespace SGD_RC.Domain.UnitTests;

public sealed class DocumentoExpedienteTests
{
    [Fact]
    public void CheckOut_Y_CheckIn_IncrementaVersionYLiberaBloqueo()
    {
        var hashInicial = Sha256Hash.Create(new string('a', 64)).Value;
        var hashV2 = Sha256Hash.Create(new string('b', 64)).Value;
        var doc = DocumentoExpediente.Crear(
            Guid.NewGuid(), "10-1001-01", "Denominación", "01/110542/v0.1.pdf",
            hashInicial, 1024, "Inicial", "contratista.1", DateTime.UtcNow).Value;

        var checkOut = doc.EjecutarCheckOut("contratista.1", DateTime.UtcNow);
        Assert.True(checkOut.IsSuccess);

        var checkOutDuplicado = doc.EjecutarCheckOut("contratista.2", DateTime.UtcNow);
        Assert.False(checkOutDuplicado.IsSuccess);

        var checkIn = doc.RegistrarCheckIn("contratista.1", "01/110542/v0.2.pdf", hashV2, 2048, "Ajuste", DateTime.UtcNow);
        Assert.True(checkIn.IsSuccess);
        Assert.Null(doc.BloqueoActivo);
        Assert.Equal("v0.2", doc.VersionActual.ToString());
    }

    [Fact]
    public void DevolverConObservaciones_SinTextoSuficiente_Falla()
    {
        var hash = Sha256Hash.Create(new string('c', 64)).Value;
        var doc = DocumentoExpediente.Crear(
            Guid.NewGuid(), "10-1001-01", "Justificación", "01/110542/v0.1.pdf",
            hash, 512, "Inicial", "contratista.1", DateTime.UtcNow).Value;

        var devolucion = doc.DevolverConObservaciones("coordinador.1", "Falta soporte", DateTime.UtcNow);
        Assert.False(devolucion.IsSuccess);
    }
}