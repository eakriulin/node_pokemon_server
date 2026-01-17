interface ILogArgs {
    msg: string;
    [key: string]: unknown;
}

export class log {
    static info(args: ILogArgs): void {
        console.info(args);
    }

    static error(args: ILogArgs): void {
        console.error(args);
    }

    static warn(args: ILogArgs): void {
        console.warn(args);
    }

    static debug(args: ILogArgs): void {
        console.debug(args);
    }
}
