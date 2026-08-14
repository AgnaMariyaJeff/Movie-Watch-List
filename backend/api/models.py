from django.contrib.auth.models import User
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Media(models.Model):
    class MediaType(models.TextChoices):
        MOVIE = "Movie", "Movie"
        TV = "TV", "TV"

    class MediaStatus(models.TextChoices):
        WATCHED = "Watched", "Watched"
        UNWATCHED = "Unwatched", "Unwatched"

    title = models.CharField(max_length=255)
    type = models.CharField(max_length=10, choices=MediaType.choices)
    status = models.CharField(
        max_length=10,
        choices=MediaStatus.choices,
        default=MediaStatus.UNWATCHED,
    )
    rating = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        validators=[MinValueValidator(1), MaxValueValidator(5)],
    )
    owner = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="media_items",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.title} ({self.type})"
