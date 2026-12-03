from django.db import models

class Product(models.Model):
    product_id = models.AutoField(primary_key=True)
    product_name = models.CharField(max_length=100)
    product_image = models.ImageField(upload_to='product_images/')
    product_description = models.TextField()
    product_quantity = models.IntegerField()
    product_category = models.ForeignKey('Category', on_delete=models.CASCADE)
    #regular selling price of the merchant
    product_selling_price = models.FloatField()
    #cost of acquiring the products
    product_purchase_price = models.FloatField()
    #wholesale selling price
    product_wholesale_price = models.FloatField()
    product_supplier = models.CharField(max_length=100)

    def __str__(self):
        return self.product_name

class Category(models.Model):
    category_id = models.AutoField(primary_key=True)
    category_name = models.CharField(max_length=100)

    def __str__(self):
        return self.category_name