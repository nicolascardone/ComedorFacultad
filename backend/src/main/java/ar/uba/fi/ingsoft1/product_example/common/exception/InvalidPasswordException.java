package ar.uba.fi.ingsoft1.product_example.common.exception;

public class InvalidPasswordException extends RuntimeException{
    public InvalidPasswordException() {
        super("Invalid Password");
    }
}
