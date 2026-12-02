using FluentValidation;
using SGD_RC.Application.Abstractions.Clock;
using SGD_RC.Application.Abstractions.Messaging;
using SGD_RC.Domain.Common;
using SGD_RC.Domain.Documentos.Entities;
using SGD_RC.Domain.Documentos.Repositories;
using SGD_RC.Domain.Documentos.ValueObjects;

namespace SGD_RC.Application.Documentos.Commands.CargarDocumentoInicial;

public sealed record CargarDocumentoInicialCommand(
    Guid ExpedienteId,
    string TerritorialCodigo,
    string Snies,
    string CodigoTrd,
    string CondicionDecreto1330,
    string Extension,
    Stream ContenidoArchivo,
    long TamanoBytes,
    string Comentario,
    string UsuarioSol) : ICommand<Guid>;

