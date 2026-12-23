class InternalServerError extends Error {
  public statusCode: number;

  constructor(message: string = 'На сервере произошла ошибка') {
    super(message);
    this.statusCode = 500;
  }
}

export default InternalServerError;