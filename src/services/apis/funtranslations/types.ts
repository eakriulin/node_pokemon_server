export interface ITranslateResponse {
    success?: {
        total?: number;
    };
    contents?: {
        translated?: string;
        text?: string;
        translation?: string;
    };
}