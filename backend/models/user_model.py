from tortoise import fields, models

class User(models.Model):
    """
    user model
    """
    id = fields.IntField(pk=True)
    openid = fields.CharField(max_length=255, unique=True, description="微信用户的唯一标识")
    nickname = fields.CharField(max_length=255, null=True, description="用户昵称")
    avatar_url = fields.CharField(max_length=1024, null=True, description="用户头像图片的 URL")
    phone_number = fields.CharField(max_length=20, null=True, unique=True, description="用户绑定的手机号")
    created_at = fields.DatetimeField(auto_now_add=True, description="创建时间")
    updated_at = fields.DatetimeField(auto_now=True, description="更新时间")

    def __str__(self):
        return self.nickname or self.openid

    class Meta:
        table = "users"
        ordering = ["-created_at"]
