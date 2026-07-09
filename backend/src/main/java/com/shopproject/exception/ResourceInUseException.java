package com.shopproject.exception;

// Für HTTP 409 Conflict — die Ressource wird von anderen Datensätzen referenziert
// und kann daher nicht gelöscht werden.
public class ResourceInUseException extends RuntimeException {
    public ResourceInUseException(String message) {
        super(message);
    }
}
