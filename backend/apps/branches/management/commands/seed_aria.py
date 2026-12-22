"""Идемпотентная команда наполнения БД демо-данными кондитерской-кафе «АриЯ»."""
from decimal import Decimal
from pathlib import Path
from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.files import File
from django.core.management.base import BaseCommand
from apps.branches.models import Branch
from apps.menu.models import BranchMenuAvailability, MenuCategory, MenuItem
from apps.bakery.models import CakeDecorOption, CakeFilling, CakePortfolioItem, CakeShape
from apps.reviews.models import Review


class AriaSeeder:
    """Класс-сценарий наполнения всех справочников, витрины и галереи."""

    def __init__(self, stdout) -> None:
        self.stdout = stdout
        self.seed_dir = Path(settings.MEDIA_ROOT) / "seed"

    def _attach_seed_image(self, instance, filename: str, field_name: str = "image", replace: bool = False) -> None:
        """Прикрепляет файл из media/seed, если он существует и поле пусто (или включён replace)."""
        path = self.seed_dir / filename
        field = getattr(instance, field_name)
        if not path.exists():
            return
        if field and field.name and not replace:
            return
        if field and field.name and Path(field.name).name == filename:
            return
        with path.open("rb") as fh:
            field.save(filename, File(fh), save=True)

    def seed_branches(self) -> dict[str, Branch]:
        data = [
            {
                "slug": "pushkina",
                "name": "АриЯ на Пушкина",
                "short_label": "Пушкина, 68",
                "format_type": Branch.FormatType.PASTRY_SHOP,
                "address": "г. Георгиевск, ул. Пушкина, 68",
                "landmark": "район остановки «Винзавод»",
                "phone": "+7 (928) 005-93-01",
                "working_hours": "Ежедневно · 08:00–21:00",
                "tagline": "Мастерская сладостей, живая витрина и кофе с утра.",
                "description": (
                    "Флагманская кондитерская, с которой всё началось: ежедневная витрина "
                    "свежих пирожных и десертов, бодрый зерновой кофе, самовывоз и приём заказов "
                    "на торты по всему КМВ."
                ),
                "features": [
                    "Полная витрина десертов",
                    "Приём и выдача заказных тортов",
                    "Кофе навынос с 08:00",
                    "Заказы по всему КМВ",
                ],
                "seats_count": 12,
                "average_check": 420,
                "rating": Decimal("4.9"),
                "yandex_maps_url": "https://yandex.ru/maps/org/ariya/211930581448/?ll=43.471579%2C44.151232&z=16",
                "twogis_url": "https://2gis.ru/georgievsk/firm/70000001061144327",
                "telegram_url": "https://t.me/ms_AriyA",
                "instagram_handle": "@ms_ariya",
                "latitude": 44.1489,
                "longitude": 43.4624,
                "sort_order": 1,
                "seed_image": "hero_bakery.jpg",
                "seed_secondary_image": "showcase_desserts.jpg",
            },
            {
                "slug": "kalinina",
                "name": "АриЯ на Калинина",
                "short_label": "Калинина, 105/1",
                "format_type": Branch.FormatType.FULL_CAFE,
                "address": "г. Георгиевск, ул. Калинина, 105/1",
                "landmark": "кирпичный зал на ~20 мест",
                "phone": "+7 (928) 936-17-54",
                "working_hours": "Ежедневно · 08:00–20:30",
                "tagline": "Полноценное кафе: завтраки в сковороде, кухня и десерты.",
                "description": (
                    "Уютное кафе со своей кухней: с утра готовим горячую шакшуку и блины, "
                    "днём — Том-Ям, пиццу, пасту и WOK. Можно спокойно посидеть с кофе, "
                    "десертом или ноутбуком."
                ),
                "features": [
                    "Завтраки и горячая кухня",
                    "Том-Ям, пицца, паста, WOK",
                    "Уютный зал и детское меню",
                    "Удобно зайти с ноутбуком",
                ],
                "seats_count": 20,
                "average_check": 600,
                "rating": Decimal("4.2"),
                "yandex_maps_url": "https://yandex.ru/maps/org/ariya/231482888674/",
                "twogis_url": "https://2gis.ru/georgievsk/search/%D0%90%D1%80%D0%B8%D1%8F%20%D0%9A%D0%B0%D0%BB%D0%B8%D0%BD%D0%B8%D0%BD%D0%B0%20105%2F1",
                "telegram_url": "https://t.me/ms_AriyA",
                "instagram_handle": "@ms_ariya",
                "latitude": 44.1512,
                "longitude": 43.4716,
                "sort_order": 2,
                "seed_image": "branch_kalinina.jpg",
                "seed_secondary_image": "shakshuka.jpg",
            },
        ]

        result = {}
        for row in data:
            seed_image = row.pop("seed_image")
            seed_secondary = row.pop("seed_secondary_image", None)
            branch, _ = Branch.objects.update_or_create(slug=row["slug"], defaults=row)
            self._attach_seed_image(branch, seed_image, replace=True)
            if seed_secondary:
                self._attach_seed_image(branch, seed_secondary, field_name="secondary_image", replace=True)
            result[branch.slug] = branch
        self.stdout.write(f"Точки: {len(result)}")
        return result

    def seed_menu(self, branches: dict[str, Branch]) -> None:
        categories_data = [
            ("vitrina", "Витрина и пирожные", MenuCategory.SectionGroup.PASTRY, "Свежие позиции, которые разбирают быстрее всего к вечеру.", "Каждый день", 1),
            ("donuts-bake", "Пончики и выпечка", MenuCategory.SectionGroup.PASTRY, "Пышное тесто, фисташка, ягодные глазури и тёплые булочки.", "К кофе", 2),
            ("coffee", "Кофе и напитки", MenuCategory.SectionGroup.DRINKS, "Зерновой кофе без лишней горечи, холодные миксы и чаи.", "С 08:00", 3),
            ("breakfast", "Завтраки", MenuCategory.SectionGroup.KITCHEN, "Сытное утро на Калинина: горячая сковорода, блины и тосты.", "Только Калинина", 4),
            ("hot-kitchen", "Горячая кухня", MenuCategory.SectionGroup.KITCHEN, "Когда хочется не только сладкого: супы, паста, пицца и WOK.", "Только Калинина", 5),
        ]
        categories = {}
        for slug, name, group, subtitle, badge, order in categories_data:
            cat, _ = MenuCategory.objects.update_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "group": group,
                    "subtitle": subtitle,
                    "badge_text": badge,
                    "sort_order": order,
                },
            )
            categories[slug] = cat

        # (slug, cat, name, price, weight, kind, desc, tags, featured, img, branches_spec)
        items_data = [
            ("anna-pavlova-cheese", "vitrina", "Анна Павлова (крем-чиз)", 250, "140 г", MenuItem.AvailabilityKind.SHOWCASE, "Хрустящая меренга снаружи, нежное суфле внутри, лёгкий крем-чиз и свежие ягоды.", ["хит", "не приторно"], True, "menu_pavlova_cheese.jpg", {"pushkina": (True, None, "Обычно до вечера"), "kalinina": (True, None, "")}),
            ("anna-pavlova", "vitrina", "Анна Павлова классик", 220, "130 г", MenuItem.AvailabilityKind.SHOWCASE, "Воздушная меренга с ягодным конфи и шапкой взбитых сливок.", ["классика"], False, None, {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("zavarnoe", "vitrina", "Заварное с кремом", 150, "110 г", MenuItem.AvailabilityKind.SHOWCASE, "Тонкое заварное тесто и честный заварной крем без маргаринового послевкусия.", ["на витрине"], True, None, {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("raspberry-tart", "vitrina", "Малиновый тарт", 250, "125 г", MenuItem.AvailabilityKind.SHOWCASE, "Рассыпчатая песочная корзинка, ванильный крем и спелая малина.", ["ягодный", "хит"], True, None, {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("honey-caramel", "vitrina", "Медово-карамельный", 200, "140 г", MenuItem.AvailabilityKind.SHOWCASE, "Тонкие медовые коржи с солёной карамелью и сметанным кремом.", ["не приторно"], False, None, {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("medovik-classic", "vitrina", "Медовый классический", 170, "130 г", MenuItem.AvailabilityKind.SHOWCASE, "Тот самый мягкий медовик, пропитанный за ночь — идеально к американо.", ["классика"], False, None, {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("ptichka-berry", "vitrina", "Птичка ягодная", 200, "120 г", MenuItem.AvailabilityKind.SHOWCASE, "Воздушное птичье молоко с натуральной ягодной кислинкой.", ["лёгкое"], False, None, {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("ptichka-candy", "vitrina", "Птичка-конфетка", 40, "35 г", MenuItem.AvailabilityKind.SHOWCASE, "Маленькая конфетка на один-два укуса, чтобы взять с собой к кофе.", ["к эспрессо"], False, None, {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("mousse-eskimo", "vitrina", "Муссовое эскимо", 180, "90 г", MenuItem.AvailabilityKind.SHOWCASE, "Нежный мусс внутри и тонкий хруст глазури — дети разбирают первым.", ["детям"], False, None, {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("honey-berry-dessert", "vitrina", "Медовое пирожное с ягодами", 210, "135 г", MenuItem.AvailabilityKind.SHOWCASE, "Мягкие медовые коржи с воздушным крем-чизом и свежими ягодами сверху.", ["новинка", "хит"], True, "menu_honey-berry-dessert.jpg", {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("donut-pistachio", "donuts-bake", "Пончик фисташка-лимон", 160, "95 г", MenuItem.AvailabilityKind.SHOWCASE, "Воздушный бриошь-пончик в фисташковой глазури с дроблёным орехом и цедрой.", ["хит"], True, "coffee_donuts.jpg", {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("donut-berry", "donuts-bake", "Пончик ягодный", 150, "95 г", MenuItem.AvailabilityKind.SHOWCASE, "Мягкое тесто, розовая ягодная глазурь и крошка сублимированной малины.", ["свежая партия"], False, None, {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("croissant", "donuts-bake", "Круассан классический", 160, "80 г", MenuItem.AvailabilityKind.SHOWCASE, "Слоёный хрустящий круассан на сливочном масле — идеально к утреннему капучино.", ["хит", "к кофе"], True, "menu_croissant.jpg", {"pushkina": (True, None, "С утра тёплые"), "kalinina": (True, None, "")}),
            ("cookie-chocolate", "donuts-bake", "Печенье шоколадное", 110, "70 г", MenuItem.AvailabilityKind.SHOWCASE, "Мягкое внутри с хрустящей корочкой и насыщенным вкусом тёмного какао.", ["к кофе"], False, "menu_cookie-chocolate.jpg", {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("cookie-red-velvet", "donuts-bake", "Печенье «Красный бархат»", 120, "70 г", MenuItem.AvailabilityKind.SHOWCASE, "Нежное бархатистое печенье с трещинками и нотками какао.", ["новинка"], False, "menu_cookie-red-velvet.jpg", {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("buns-daily", "donuts-bake", "Сдобные булочки дня", 140, "110 г", MenuItem.AvailabilityKind.SHOWCASE, "Утренняя выпечка с корицей, маком или ореховой крошкой.", ["утром тёплые"], False, None, {"pushkina": (True, None, "Свежая партия с 08:30"), "kalinina": (True, None, "")}),
            ("cappuccino", "coffee", "Капучино", 180, "250 / 350 мл", MenuItem.AvailabilityKind.TO_ORDER, "Сбалансированный эспрессо и плотная глянцевая пенка без кипятка и горечи.", ["хит"], True, "menu_cappuccino.jpg", {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("latte", "coffee", "Латте с рисунком", 195, "300 мл", MenuItem.AvailabilityKind.TO_ORDER, "Мягкий молочный кофе — можно на альтернативном молоке.", ["нежный"], True, None, {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("espresso-double", "coffee", "Двойной эспрессо", 140, "60 мл", MenuItem.AvailabilityKind.TO_ORDER, "Плотный шот с яркой крема и орехово-шоколадным профилем.", ["бодрит"], False, "espresso_bar.jpg", {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("raf-seasonal", "coffee", "Раф солёная карамель", 240, "300 мл", MenuItem.AvailabilityKind.SEASONAL, "Сливочный раф с домашней карамелью и щепоткой морской соли.", ["сезонный"], False, None, {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("ice-citrus", "coffee", "Домашние лимонады", 210, "400 мл", MenuItem.AvailabilityKind.TO_ORDER, "Освежающие лимонады на выбор: цитрус-мята, ягодный или облепиховый.", ["освежает", "хит"], True, "menu_ice-citrus.jpg", {"pushkina": (True, None, ""), "kalinina": (True, None, "")}),
            ("shakshuka", "breakfast", "Шакшука в сковороде", 390, "320 г", MenuItem.AvailabilityKind.TO_ORDER, "Томлёные томаты, сладкий перец, два яйца всмятку, свежая кинза и тосты.", ["хит", "завтрак"], True, "shakshuka.jpg", {"kalinina": (True, None, "Готовим с 08:00")}),
            ("crepes-sweet", "breakfast", "Блины с ягодами и крем-чизом", 290, "240 г", MenuItem.AvailabilityKind.TO_ORDER, "Тонкие домашние блины, нежный крем и тёплый ягодный соус.", ["завтрак"], False, None, {"kalinina": (True, None, "")}),
            ("club-sandwich", "breakfast", "Сытный клаб-сэндвич", 340, "260 г", MenuItem.AvailabilityKind.TO_ORDER, "Поджаренный хлеб, куриное филе, сыр, свежие овощи и соус.", ["навынос"], False, None, {"kalinina": (True, None, "")}),
            ("tom-yum", "hot-kitchen", "Том-Ям с морепродуктами", 490, "380 г", MenuItem.AvailabilityKind.TO_ORDER, "Ароматный кисло-острый суп на кокосовом молоке, подаём с рисом и лаймом.", ["хит", "горячее"], True, None, {"kalinina": (True, None, "Только в зале и навынос")}),
            ("pasta-carbonara", "hot-kitchen", "Паста Карбонара", 420, "310 г", MenuItem.AvailabilityKind.TO_ORDER, "Тальятелле в сливочном соусе с хрустящим беконом, пармезаном и желтком.", ["хит", "сытно"], True, "menu_pasta-carbonara.jpg", {"kalinina": (True, None, "")}),
            ("wok-chicken", "hot-kitchen", "WOK с курицей и овощами", 390, "320 г", MenuItem.AvailabilityKind.TO_ORDER, "Лапша с хрустящими овощами, сочной курицей и кунжутным соусом.", ["быстро"], False, None, {"kalinina": (True, None, "")}),
            ("pizza-caesar", "hot-kitchen", "Римская пицца / Цезарь", 540, "420 г", MenuItem.AvailabilityKind.TO_ORDER, "Тонкая хрустящая основа, курица, салат романо, томаты черри и соус.", ["на компанию"], False, None, {"kalinina": (True, None, "")}),
        ]

        for idx, row in enumerate(items_data, start=1):
            slug, cat_slug, name, price, weight, kind, desc, tags, featured, img, branch_map = row
            item, _ = MenuItem.objects.update_or_create(
                slug=slug,
                defaults={
                    "category": categories[cat_slug],
                    "name": name,
                    "description": desc,
                    "price": price,
                    "weight_or_volume": weight,
                    "availability_kind": kind,
                    "tags": tags,
                    "is_featured": featured,
                    "sort_order": idx,
                },
            )
            if img:
                self._attach_seed_image(item, img, replace=img.startswith("menu_"))
            elif item.image:
                # Очищаем старые дублирующиеся фото, чтобы для позиции отображалась честная заглушка с именем файла
                item.image.delete(save=True)
            # Синхронизируем наличие по точкам строго по описанию
            item.branch_availabilities.exclude(branch__slug__in=branch_map.keys()).delete()
            for b_slug, (is_avail, price_override, note) in branch_map.items():
                BranchMenuAvailability.objects.update_or_create(
                    branch=branches[b_slug],
                    item=item,
                    defaults={
                        "is_available": is_avail,
                        "price_override": price_override,
                        "note": note,
                    },
                )
        self.stdout.write(f"Меню: {len(items_data)} позиций")

    def seed_bakery(self) -> None:
        shapes_data = [
            ("bento", "Бенто-торт", "bento", "Для двоих или с приколом на 1–3 чел.", Decimal("0.5"), Decimal("1.0"), Decimal("0.5"), Decimal("0.5"), 1, 5, Decimal("1.15"), 1),
            ("round", "Классический круглый", "round", "Самый популярный формат на 6–20 гостей.", Decimal("1.0"), Decimal("4.5"), Decimal("2.0"), Decimal("0.5"), 1, 6, Decimal("1.00"), 2),
            ("rectangular", "Прямоугольный на юбилей", "rectangular", "Удобно резать на большую компанию.", Decimal("2.5"), Decimal("8.0"), Decimal("3.5"), Decimal("0.5"), 1, 7, Decimal("1.05"), 3),
            ("tiered", "Двухъярусный", "tiered", "Свадьба, помолвка или большой праздник.", Decimal("3.5"), Decimal("10.0"), Decimal("4.5"), Decimal("0.5"), 2, 7, Decimal("1.20"), 4),
        ]
        shapes = {}
        for slug, name, key, sub, min_w, max_w, def_w, step_w, tiers, spk, mult, order in shapes_data:
            obj, _ = CakeShape.objects.update_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "shape_key": key,
                    "subtitle": sub,
                    "min_weight_kg": min_w,
                    "max_weight_kg": max_w,
                    "default_weight_kg": def_w,
                    "weight_step_kg": step_w,
                    "tiers": tiers,
                    "servings_per_kg": spk,
                    "price_multiplier": mult,
                    "sort_order": order,
                },
            )
            shapes[slug] = obj

        fillings_data = [
            ("pistachio-raspberry", "Фисташка — малина", "Орехово-ягодный", "Влажный фисташковый бисквит, лёгкий крем-чиз и яркое малиновое конфи с кислинкой.", 2150, "#A9BC87", "#FAF6EE", "#B52E4A", ["хит", "не приторно"], True, "filling_pistachio_raspberry.jpg", 1),
            ("chocolate-caramel", "Шоколад — солёная карамель", "Насыщенный шоколад", "Тёмные влажные коржи на какао, ганаш и домашняя солёная карамель с орехами.", 2050, "#4B2E22", "#6C4533", "#C9822B", ["хит", "сладкоежкам"], True, "filling_chocolate_caramel.jpg", 2),
            ("vanilla-berry", "Ваниль — лесные ягоды", "Лёгкий и свежий", "Нежный ванильный бисквит, сливочный крем-чиз и прослойка черники, малины и смородины.", 1900, "#EBD4A7", "#FBF7F0", "#7D3153", ["детям", "классика"], True, None, 3),
            ("honey-caramel-cake", "Медовик с карамелью", "Тёплый и уютный", "Тонкие ароматные коржи, взбитая сметана и мягкий карамельный акцент.", 1850, "#C9934E", "#F7EBD5", "#B56F28", ["не приторно"], False, None, 4),
            ("red-velvet-cherry", "Красный бархат — вишня", "С кислинкой", "Бархатистые коржи, крем-чиз и цельная пряная вишня в компоте.", 2000, "#8C262E", "#F9F3EC", "#5C111B", ["праздничный"], False, None, 5),
            ("meringue-nut", "Хрустящая меренга — орех", "Текстурный хит", "Ореховые коржи безе, крем маскарпоне и молочный шоколад с фундуком.", 2100, "#DFC8A6", "#F7F1E7", "#7D543D", ["без лишней муки"], False, None, 6),
            ("cheesecake-ny", "Классический чизкейк", "Нежный сливочный", "Запечённый сливочный сыр на рассыпчатой песочной основе с румяной корочкой.", 1950, "#C7A47A", "#F8F0DC", "#E4BE80", ["хит", "классика"], True, None, 7),
        ]
        fillings = {}
        for slug, name, profile, desc, price, sponge, cream, accent, tags, pop, img, order in fillings_data:
            obj, _ = CakeFilling.objects.update_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "flavor_profile": profile,
                    "description": desc,
                    "price_per_kg": price,
                    "sponge_color": sponge,
                    "cream_color": cream,
                    "accent_color": accent,
                    "tags": tags,
                    "is_popular": pop,
                    "sort_order": order,
                },
            )
            if img:
                self._attach_seed_image(obj, img)
            fillings[slug] = obj

        decor_data = [
            ("berries", "Свежие ягоды", "berries", "Голубика, малина, розмарин или мята по сезону.", 450, True, 1),
            ("inscription", "Именная надпись", "inscription", "Аккуратная надпись кремом на верхушке торта.", 0, True, 2),
            ("gold-leaf", "Сусальное золото и мазки", "gold_leaf", "Фактурные мазки мастихином и лёгкие акценты.", 350, False, 3),
            ("macarons", "Макаронс", "macarons", "Композиция из 4–6 нежных макаронс в тон торта.", 550, False, 4),
            ("ribbons", "Атласные бантики", "ribbons", "Минималистичный тренд с тонкими лентами.", 300, False, 5),
            ("flowers", "Живые цветы", "flowers", "Изолированные бутоны роз и эвкалипт.", 700, False, 6),
            ("custom-art", "Индивидуальный рисунок / юмор", "custom_art", "Мем, боксёрские перчатки, логотип или ваш эскиз.", 650, False, 7),
        ]
        decors = {}
        for slug, name, key, desc, price, is_def, order in decor_data:
            obj, _ = CakeDecorOption.objects.update_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "decor_key": key,
                    "description": desc,
                    "price": price,
                    "is_default": is_def,
                    "sort_order": order,
                },
            )
            decors[slug] = obj

        portfolio_data = [
            # 4 новых торта с идеально совпадающими парными фото (целый + разрез)
            ("red-velvet-cake", "Красный бархат", CakePortfolioItem.Occasion.BIRTHDAY, "Влажные алые коржи с лёгкой ноткой какао, нежный крем-чиз, бархатная крошка и лепестки роз.", Decimal("2.0"), 4200, "#F6EFE2", "none", "", "round", "red-velvet-cherry", ["berries"], "cake_red_velvet.jpg", "cutaway_red-velvet-cake.jpg", True, 1),
            ("cheesecake-classic", "Чизкейк классический", CakePortfolioItem.Occasion.BIRTHDAY, "Запечённый нежный чизкейк с румяной корочкой на рассыпчатой песочной основе — без приторности.", Decimal("1.5"), 3400, "#F7EBD3", "none", "", "round", "cheesecake-ny", [], "cake_cheesecake.jpg", "cutaway_cheesecake-classic.jpg", True, 2),
            ("chocolate-truffle-cake", "Шоколадный трюфель", CakePortfolioItem.Occasion.JUBILEE, "Насыщенные тёмные коржи, бархатный шоколадный ганаш и глянцевая сетка сверху.", Decimal("2.0"), 4500, "#4B2E22", "chocolate", "", "round", "chocolate-caramel", [], "cake_chocolate_truffle.jpg", "cutaway_chocolate-truffle-cake.jpg", True, 3),
            ("honey-medovik-cake", "Медовик классический", CakePortfolioItem.Occasion.JUBILEE, "Много тонких ароматных медовых коржей, нежный сметанный крем и золотистая крошка.", Decimal("2.0"), 3900, "#D3A162", "none", "", "round", "honey-caramel-cake", [], "cake_honey_medovik.jpg", "cutaway_honey-medovik-cake.jpg", True, 4),
            # Остальные работы из каталога (разрезы подтянутся после добавления файлов)
            ("berry-date-cake", "Ягодный «21 900 дней»", CakePortfolioItem.Occasion.JUBILEE, "Плотный крем-чиз, свежая голубика с мятой и мазки морской волны с каплей золота — когда юбилей без скучных розочек.", Decimal("2.0"), 4600, "#F5F0E6", "none", "21 900 дней", "round", "vanilla-berry", ["berries", "gold-leaf", "inscription"], "cake_berry.jpg", None, True, 5),
            ("crimson-glaze-macarons", "Зеркальная вишня и макаронс", CakePortfolioItem.Occasion.BIRTHDAY, "Глянцевая алая глазурь, лёгкий муссовый баланс и венок из пастельных макаронс.", Decimal("1.5"), 3900, "#A9222B", "none", "", "round", "red-velvet-cherry", ["macarons"], "cake_red_glaze.jpg", None, True, 6),
            ("wedding-dusty-rose", "Свадебный с пыльной розой", CakePortfolioItem.Occasion.WEDDING, "Два яруса текстурного крем-чиза, садовые розы и эвкалипт. Берём заказы с доставкой по КМВ.", Decimal("5.0"), 12900, "#F6F1E9", "none", "", "tiered", "pistachio-raspberry", ["flowers", "gold-leaf"], "cake_wedding.jpg", None, True, 7),
            ("coquette-ribbons", "Бенто-ленточки", CakePortfolioItem.Occasion.BIRTHDAY, "Лаконичный светлый крем, бусины и тонкие бордовые банты. Идеально на камерный праздник.", Decimal("1.0"), 2700, "#F8F3EC", "none", "Happy day", "bento", "vanilla-berry", ["ribbons", "inscription"], "cake_ribbon.jpg", None, True, 8),
            ("nutty-open-meringue", "Открытый ореховый", CakePortfolioItem.Occasion.FUN, "Никакой мастики — только хруст ореховой меренги, шапки маскарпоне и горсть жареного фундука.", Decimal("2.0"), 4500, "#EFE5D6", "chocolate", "", "round", "meringue-nut", ["berries"], "cake_nutty.jpg", None, True, 9),
        ]
        active_slugs = [row[0] for row in portfolio_data]
        CakePortfolioItem.objects.exclude(slug__in=active_slugs).delete()
        for slug, name, occ, desc, weight, approx, color, drip, inscr, shape_k, fill_k, dec_keys, img, cut_img, feat, order in portfolio_data:
            obj, _ = CakePortfolioItem.objects.update_or_create(
                slug=slug,
                defaults={
                    "name": name,
                    "occasion": occ,
                    "description": desc,
                    "weight_kg": weight,
                    "approximate_price": approx,
                    "default_cream_color": color,
                    "default_drip_style": drip,
                    "default_inscription": inscr,
                    "shape": shapes[shape_k],
                    "filling": fillings[fill_k],
                    "is_featured": feat,
                    "sort_order": order,
                },
            )
            obj.suggested_decor.set([decors[k] for k in dec_keys])
            self._attach_seed_image(obj, img)
            if cut_img:
                self._attach_seed_image(obj, cut_img, field_name="cutaway_image", replace=True)
        self.stdout.write(f"Мастерская: {len(shapes)} форм, {len(fillings)} начинок, {len(portfolio_data)} работ")

    def seed_reviews(self, branches: dict[str, Branch]) -> None:
        reviews_data = [
            ("Екатерина М.", 5, Review.SourceType.YANDEX, "Единственное место в городе, где десерты не приторные. Анна Павлова просто идеальная, а кофе правда не горчит.", "Десерты", "Яндекс.Карты · 4.9", "pushkina", 1),
            ("Артём Г.", 5, Review.SourceType.TWOGIS, "Забегаем на Калинина утром за шакшукой и капучино. Уютный кирпичный зал, живая атмосфера и не чувствуешь себя как в пластиковой сети.", "Завтраки", "2ГИС · недавно", "kalinina", 2),
            ("Ольга С.", 5, Review.SourceType.TELEGRAM, "Заказывали торт на юбилей в Пятигорск: привезли вовремя, внутри фисташка-малина зашла вообще всем, даже тем, кто «я сладкое не ем».", "Торт по КМВ", "Telegram", "pushkina", 3),
            ("Марина В.", 5, Review.SourceType.YANDEX, "Персонал очень душевный, всегда подскажут, что сегодня самое свежее на витрине. Из минусов — в выходные вечером фиг найдёшь столик.", "Атмосфера", "Яндекс.Карты", "pushkina", 4),
            ("Дмитрий К.", 5, Review.SourceType.TWOGIS, "Редкий случай, когда и Том-Ям норм, и десерты на уровне, и с ноутбуком спокойно посидеть можно.", "Кухня и кофе", "2ГИС", "kalinina", 5),
        ]
        for author, rating, source, text, tag, pub_label, b_slug, order in reviews_data:
            Review.objects.update_or_create(
                author_name=author,
                source=source,
                defaults={
                    "rating": rating,
                    "text": text,
                    "highlight_tag": tag,
                    "published_label": pub_label,
                    "branch": branches[b_slug],
                    "sort_order": order,
                },
            )
        self.stdout.write(f"Отзывы: {len(reviews_data)}")

    def seed_demo_admin(self) -> None:
        user_model = get_user_model()
        if not user_model.objects.filter(username="admin").exists():
            user_model.objects.create_superuser("admin", "admin@aria.local", "aria-admin-2026")
            self.stdout.write("Создан локальный суперпользователь admin / aria-admin-2026")


class Command(BaseCommand):
    help = "Заполняет локальную БД демо-данными сети «АриЯ» (идемпотентно)."

    def handle(self, *args, **options) -> None:
        seeder = AriaSeeder(self.stdout)
        branches = seeder.seed_branches()
        seeder.seed_menu(branches)
        seeder.seed_bakery()
        seeder.seed_reviews(branches)
        seeder.seed_demo_admin()
        self.stdout.write(self.style.SUCCESS("Готово: демо-данные «АриЯ» загружены!"))
