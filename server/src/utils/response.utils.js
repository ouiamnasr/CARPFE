class ResponseHandler {
  success(res, data = null, message = 'Opération réussie', statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data
    });
  }

  error(res, error = null, message = 'Une erreur est survenue', statusCode = 500) {
    // Log error for debugging
    if (error) {
      console.error('Error:', error);
    }

    return res.status(statusCode).json({
      success: false,
      message,
      error: process.env.NODE_ENV === 'development' ? error?.message : undefined
    });
  }

  // Specific response methods
  created(res, data = null, message = 'Ressource créée avec succès') {
    return this.success(res, data, message, 201);
  }

  badRequest(res, error = null, message = 'Requête invalide') {
    return this.error(res, error, message, 400);
  }

  unauthorized(res, error = null, message = 'Non autorisé') {
    return this.error(res, error, message, 401);
  }

  forbidden(res, error = null, message = 'Accès refusé') {
    return this.error(res, error, message, 403);
  }

  notFound(res, error = null, message = 'Ressource non trouvée') {
    return this.error(res, error, message, 404);
  }

  conflict(res, error = null, message = 'Conflit avec une ressource existante') {
    return this.error(res, error, message, 409);
  }

  validationError(res, error = null, message = 'Erreur de validation') {
    return this.error(res, error, message, 422);
  }

  // Pagination response
  paginated(res, {
    data,
    total,
    page,
    limit,
    message = 'Données récupérées avec succès'
  }) {
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return this.success(res, {
      data,
      pagination: {
        total,
        totalPages,
        currentPage: page,
        limit,
        hasNextPage,
        hasPrevPage
      }
    }, message);
  }
}

module.exports = new ResponseHandler(); 