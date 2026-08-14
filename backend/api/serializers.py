from django.contrib.auth.models import User
from rest_framework import serializers

from .models import Media


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ("id", "username", "email", "password")
        extra_kwargs = {"email": {"required": False, "allow_blank": True}}

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email", ""),
            password=validated_data["password"],
        )


class MediaSerializer(serializers.ModelSerializer):
    owner = serializers.ReadOnlyField(source="owner.username")

    class Meta:
        model = Media
        fields = (
            "id",
            "title",
            "type",
            "status",
            "rating",
            "owner",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("owner", "created_at", "updated_at")

    def validate_rating(self, value):
        if value is not None and not (1 <= value <= 5):
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value

    def validate(self, attrs):
        status = attrs.get("status", getattr(self.instance, "status", Media.MediaStatus.UNWATCHED))
        rating = attrs.get("rating", getattr(self.instance, "rating", None))

        if status == Media.MediaStatus.UNWATCHED:
            # Clear rating when media is marked unwatched.
            attrs["rating"] = None
        elif rating is not None and not (1 <= rating <= 5):
            raise serializers.ValidationError({"rating": "Rating must be between 1 and 5."})

        return attrs
