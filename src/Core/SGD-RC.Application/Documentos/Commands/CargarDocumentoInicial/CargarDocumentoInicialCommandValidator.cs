using FluentValidation;
using SGD_RC.Application.Abstractions.Clock;
using SGD_RC.Application.Abstractions.Messaging;
using SGD_RC.Domain.Common;
using SGD_RC.Domain.Documentos.Entities;
using SGD_RC.Domain.Documentos.Repositories;
using SGD_RC.Domain.Documentos.ValueObjects;

namespace SGD_RC.Application.Documentos.Commands.CargarDocumentoInicial;

public sealed class CargarDocumentoInicialCommandValidator : AbstractValidator<CargarDocumentoInicialCommand>
{
    private static readonly string[] ExtensionesPermitidas = [".pdf", ".docx", ".xlsx"];
    private const long MaxTamanoBytes = 250L * 1024 * 1024;

    public CargarDocumentoInicialCommandValidator()
    {
        RuleFor(x => x.ExpedienteId).NotEmpty();
        RuleFor(x => x.TerritorialCodigo).NotEmpty().MaximumLength(10);
        RuleFor(x => x.Snies).NotEmpty().MaximumLength(20);
        RuleFor(x => x.CodigoTrd).NotEmpty().MaximumLength(80);
        RuleFor(x => x.CondicionDecreto1330).NotEmpty().MaximumLength(120);
        RuleFor(x => x.TamanoBytes)
            .GreaterThan(0).WithMessage("El archivo no puede estar vacío.")
            .LessThanOrEqualTo(MaxTamanoBytes).WithMessage("El archivo supera el límite de 250 MB.");
        RuleFor(x => x.Extension.ToLowerInvariant())
            .Must(ext => ExtensionesPermitidas.Contains(ext))
            .WithMessage("Extensión no permitida. Solo se aceptan .pdf, .docx y .xlsx.");
        RuleFor(x => x.UsuarioSol).NotEmpty();
    }
}
