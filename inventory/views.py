from django.shortcuts import render
from django.http import HttpResponse
from django.template import loader
from .models import Product, Category

def dashboard(request):
    products = Product.objects.all()
    categories = Product.objects.all()

    template = loader.get_template('inventory/home.html')

    # for product in products:
    #     print("product name:", product.product_name)
    context = {
        'products': products,
        'categories': categories,
    }
    return HttpResponse(template.render(context, request))