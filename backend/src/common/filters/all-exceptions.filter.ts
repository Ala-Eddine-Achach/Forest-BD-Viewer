import { Catch, ArgumentsHost, HttpException, Logger } from '@nestjs/common';
import { GqlExceptionFilter, GqlArgumentsHost } from '@nestjs/graphql';

@Catch()
export class AllExceptionsFilter implements GqlExceptionFilter {
    private readonly logger = new Logger(AllExceptionsFilter.name);

    catch(exception: any, host: ArgumentsHost) {
        const gqlHost = GqlArgumentsHost.create(host);
        const info = gqlHost.getInfo();

        const status = exception instanceof HttpException
            ? exception.getStatus()
            : 500;

        const response = exception instanceof HttpException
            ? exception.getResponse()
            : { message: 'Internal server error', statusCode: 500 };

        this.logger.error(
            `GraphQL Error: ${JSON.stringify({
                path: info?.path,
                status,
                response,
                exception: exception.message,
                stack: exception.stack,
            })}`
        );

        return exception;
    }
}
