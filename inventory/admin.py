from django.contrib import admin
from .models import Product, Category

admin.site.register(Product)
admin.site.register(Category)

#we can also do like this
# class ProductAdmin(admin.ModelAdmin):
#     list_display = ('product_name', 'product_price')

# admin.site.register(Product, ProductAdmin)