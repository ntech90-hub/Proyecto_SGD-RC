namespace SGD_RC.Application.Abstractions.Data;

using System.Data;
public interface ISqlConnectionFactory
{
    IDbConnection CreateConnection();
}