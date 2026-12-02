using SGD_RC.Domain.Common;

namespace SGD_RC.Domain.Documentos.ValueObjects;

public sealed record CheckOutLock(string LockedByUser, DateTime LockedAtUtc);