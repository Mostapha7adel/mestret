import {
  BusinessType,
  DayOfWeek,
  MenuItemStatus,
  PrismaClient,
  RoleName,
  RestaurantStatus,
  UserStatus,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const [superAdminRole, adminRole, managerRole] = await Promise.all([
    prisma.role.upsert({
      where: { name: RoleName.SUPER_ADMIN },
      update: {},
      create: { name: RoleName.SUPER_ADMIN },
    }),
    prisma.role.upsert({
      where: { name: RoleName.ADMIN },
      update: {},
      create: { name: RoleName.ADMIN },
    }),
    prisma.role.upsert({
      where: { name: RoleName.RESTAURANT_MANAGER },
      update: {},
      create: { name: RoleName.RESTAURANT_MANAGER },
    }),
  ]);

  const superAdminPasswordHash = await bcrypt.hash('Admin@123', 12);
  const adminPasswordHash = await bcrypt.hash('Admin@2026', 12);
  const managerPasswordHash = await bcrypt.hash('Manager@123', 12);

  await prisma.user.upsert({
    where: { email: 'admin@mestric.local' },
    update: {
      fullName: 'مشرف المنصة',
      roleId: superAdminRole.id,
      status: UserStatus.ACTIVE,
      passwordHash: superAdminPasswordHash,
      phone: '0500000000',
    },
    create: {
      fullName: 'مشرف المنصة',
      email: 'admin@mestric.local',
      passwordHash: superAdminPasswordHash,
      phone: '0500000000',
      status: UserStatus.ACTIVE,
      roleId: superAdminRole.id,
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin2@mestric.local' },
    update: {
      fullName: 'Admin Backup',
      roleId: adminRole.id,
      status: UserStatus.ACTIVE,
      passwordHash: adminPasswordHash,
      phone: '0500000001',
    },
    create: {
      fullName: 'Admin Backup',
      email: 'admin2@mestric.local',
      passwordHash: adminPasswordHash,
      phone: '0500000001',
      status: UserStatus.ACTIVE,
      roleId: adminRole.id,
    },
  });

  await prisma.user.upsert({
    where: { email: 'manager@mestric.local' },
    update: {
      fullName: 'مدير مطعم',
      roleId: managerRole.id,
      status: UserStatus.ACTIVE,
      passwordHash: managerPasswordHash,
      phone: '0511111111',
    },
    create: {
      fullName: 'مدير مطعم',
      email: 'manager@mestric.local',
      passwordHash: managerPasswordHash,
      phone: '0511111111',
      status: UserStatus.ACTIVE,
      roleId: managerRole.id,
    },
  });

  await prisma.siteContent.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  const defaultSteps = [
    {
      title: 'ابحث',
      description: 'ابحث عن المطاعم والكافيهات القريبة منك',
      iconKey: 'Search',
      sortOrder: 1,
    },
    {
      title: 'اختر',
      description: 'اختر المكان المناسب من الخريطة التفاعلية',
      iconKey: 'MapPin',
      sortOrder: 2,
    },
    {
      title: 'احصل على العرض',
      description: 'استفد من العروض والخصومات الحصرية',
      iconKey: 'Gift',
      sortOrder: 3,
    },
    {
      title: 'استمتع',
      description: 'استمتع بتجربة طعام رائعة بأسعار مميزة',
      iconKey: 'Smile',
      sortOrder: 4,
    },
  ];

  const existingSteps = await prisma.siteHowItWorksStep.count({
    where: { deletedAt: null },
  });
  if (existingSteps === 0) {
    await prisma.siteHowItWorksStep.createMany({
      data: defaultSteps,
    });
  }

  const existingFeatures = await prisma.siteFeature.count({
    where: { deletedAt: null },
  });
  if (existingFeatures === 0) {
    await prisma.siteFeature.createMany({
      data: [
        {
          title: 'خريطة تفاعلية ومباشرة',
          subtitle: 'لا تضيع وقتك في البحث',
          description:
            'اكتشف المطاعم والكافيهات المحيطة بك فوراً عبر خريطة حية واستفد من الاتجاهات الدقيقة.',
          imageUrl:
            'https://images.unsplash.com/photo-1720135885007-454165745e21?crop=entropy&cs=tinysrgb&fit=max&fm=jpg',
          iconKey: 'Map',
          isReverse: false,
          sortOrder: 1,
          isActive: true,
        },
        {
          title: 'بحث ذكي وفلاتر متقدمة',
          subtitle: 'ماذا تشتهي اليوم؟',
          description:
            'استخدم البحث الذكي للوصول للمكان المناسب حسب التصنيف أو المسافة أو العرض.',
          imageUrl:
            'https://images.unsplash.com/photo-1557301276-18c1bc4b70be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg',
          iconKey: 'Search',
          isReverse: true,
          sortOrder: 2,
          isActive: true,
        },
        {
          title: 'عروض حصرية وخصومات',
          subtitle: 'وفر في كل وجبة',
          description:
            'استمتع بخصومات مستمرة وتابع أفضل العروض المحدثة من المطاعم والكافيهات القريبة.',
          imageUrl:
            'https://images.unsplash.com/photo-1773898203614-e9234f180705?crop=entropy&cs=tinysrgb&fit=max&fm=jpg',
          iconKey: 'Tag',
          isReverse: false,
          sortOrder: 3,
          isActive: true,
        },
      ],
    });
  }

  const existingPricingPlans = await prisma.sitePricingPlan.count({
    where: { deletedAt: null },
  });
  if (existingPricingPlans === 0) {
    await prisma.sitePricingPlan.createMany({
      data: [
        {
          name: 'Starter',
          subtitle: 'مناسبة للبدايات',
          priceSar: 99,
          billingCycle: 'MONTHLY',
          features: ['صفحة مطعم', 'إدارة منيو أساسية', 'دعم عبر البريد'],
          ctaText: 'اشترك الآن',
          sortOrder: 1,
          isActive: true,
          isFeatured: false,
        },
        {
          name: 'Growth',
          subtitle: 'الأكثر اختيارًا',
          priceSar: 249,
          billingCycle: 'MONTHLY',
          features: [
            'كل ما في Starter',
            'عروض وكوبونات',
            'إحصائيات متقدمة',
            'أولوية في الدعم',
          ],
          ctaText: 'ابدأ الآن',
          sortOrder: 2,
          isActive: true,
          isFeatured: true,
        },
        {
          name: 'Enterprise',
          subtitle: 'للسلاسل الكبيرة',
          priceSar: 599,
          billingCycle: 'MONTHLY',
          features: [
            'كل ما في Growth',
            'فروع متعددة',
            'مدير حساب مخصص',
            'تكاملات خاصة',
          ],
          ctaText: 'تواصل معنا',
          sortOrder: 3,
          isActive: true,
          isFeatured: false,
        },
      ],
    });
  }

  const superAdminUser = await prisma.user.findUnique({
    where: { email: 'admin@mestric.local' },
    select: { id: true },
  });
  const managerUser = await prisma.user.findUnique({
    where: { email: 'manager@mestric.local' },
    select: { id: true },
  });

  if (superAdminUser && managerUser) {
    const seedRestaurants = [
      {
        name: 'روقان كافيه',
        cuisine: 'قهوة مختصة',
        businessType: BusinessType.CAFE,
        address: 'التحلية، الرياض، السعودية',
        latitude: 24.7112,
        longitude: 46.6734,
        openingHours: '08:00 - 01:00',
        openingTime: '08:00',
        closingTime: '01:00',
        rating: 4.6,
        primaryOfferText: 'خصم 15% على المشروبات الساخنة',
        priceTier: '$$',
      },
      {
        name: 'بيت المشويات',
        cuisine: 'مشويات عربية',
        businessType: BusinessType.RESTAURANT,
        address: 'حي الربوة، الرياض، السعودية',
        latitude: 24.6798,
        longitude: 46.7619,
        openingHours: '12:00 - 02:00',
        openingTime: '12:00',
        closingTime: '02:00',
        rating: 4.4,
        primaryOfferText: 'وجبة عائلية بسعر خاص',
        priceTier: '$$$',
      },
      {
        name: 'حلو وبارد',
        cuisine: 'حلويات ومشروبات باردة',
        businessType: BusinessType.DESSERT,
        address: 'طريق الملك عبدالعزيز، جدة، السعودية',
        latitude: 21.5721,
        longitude: 39.1236,
        openingHours: '10:00 - 12:00',
        openingTime: '10:00',
        closingTime: '00:00',
        rating: 4.7,
        primaryOfferText: '2 آيس كريم بسعر 1',
        priceTier: '$$',
      },
    ];

    for (const restaurantSeed of seedRestaurants) {
      const existingRestaurant = await prisma.restaurant.findFirst({
        where: { name: restaurantSeed.name, deletedAt: null },
        select: { id: true },
      });

      const restaurant = existingRestaurant
        ? await prisma.restaurant.update({
            where: { id: existingRestaurant.id },
            data: {
              cuisine: restaurantSeed.cuisine,
              businessType: restaurantSeed.businessType,
              address: restaurantSeed.address,
              latitude: restaurantSeed.latitude,
              longitude: restaurantSeed.longitude,
              openingHours: restaurantSeed.openingHours,
              openingTime: restaurantSeed.openingTime,
              closingTime: restaurantSeed.closingTime,
              rating: restaurantSeed.rating,
              primaryOfferText: restaurantSeed.primaryOfferText,
              priceTier: restaurantSeed.priceTier,
              status: RestaurantStatus.ACTIVE,
              isFeatured: true,
              country: 'Saudi Arabia',
              phone: '0500001111',
            },
            select: { id: true },
          })
        : await prisma.restaurant.create({
            data: {
              name: restaurantSeed.name,
              cuisine: restaurantSeed.cuisine,
              businessType: restaurantSeed.businessType,
              address: restaurantSeed.address,
              latitude: restaurantSeed.latitude,
              longitude: restaurantSeed.longitude,
              openingHours: restaurantSeed.openingHours,
              openingTime: restaurantSeed.openingTime,
              closingTime: restaurantSeed.closingTime,
              rating: restaurantSeed.rating,
              primaryOfferText: restaurantSeed.primaryOfferText,
              priceTier: restaurantSeed.priceTier,
              status: RestaurantStatus.ACTIVE,
              isFeatured: true,
              country: 'Saudi Arabia',
              phone: '0500001111',
              createdById: superAdminUser.id,
            },
            select: { id: true },
          });

      await prisma.restaurantManagerAssignment.upsert({
        where: {
          restaurantId_managerId: {
            restaurantId: restaurant.id,
            managerId: managerUser.id,
          },
        },
        update: {},
        create: {
          restaurantId: restaurant.id,
          managerId: managerUser.id,
        },
      });

      const seedMenuItems = [
        {
          name: 'لاتيه إسباني',
          category: 'مشروبات',
          description: 'اسبريسو مع حليب مبخر ولمسة فانيلا',
          price: 22,
          rating: 4.8,
        },
        {
          name: 'برجر لحم فاخر',
          category: 'وجبات',
          description: 'لحم بقري طازج مع جبنة وصوص خاص',
          price: 38,
          rating: 4.5,
        },
        {
          name: 'تشيزكيك الفراولة',
          category: 'حلويات',
          description: 'تشيزكيك كريمي مع صوص فراولة',
          price: 24,
          rating: 4.7,
        },
      ];

      for (const menuSeed of seedMenuItems) {
        const existingMenuItem = await prisma.menuItem.findFirst({
          where: {
            restaurantId: restaurant.id,
            name: menuSeed.name,
            deletedAt: null,
          },
          select: { id: true },
        });

        const menuItem = existingMenuItem
          ? await prisma.menuItem.update({
              where: { id: existingMenuItem.id },
              data: {
                category: menuSeed.category,
                description: menuSeed.description,
                price: menuSeed.price,
                rating: menuSeed.rating,
                status: MenuItemStatus.AVAILABLE,
                stockQty: 20,
                lowStockThreshold: 5,
                isOutOfStock: false,
              },
              select: { id: true },
            })
          : await prisma.menuItem.create({
              data: {
                restaurantId: restaurant.id,
                name: menuSeed.name,
                category: menuSeed.category,
                description: menuSeed.description,
                price: menuSeed.price,
                rating: menuSeed.rating,
                status: MenuItemStatus.AVAILABLE,
                stockQty: 20,
                lowStockThreshold: 5,
                isOutOfStock: false,
                createdById: superAdminUser.id,
              },
              select: { id: true },
            });

        const availabilityCount = await prisma.menuItemAvailability.count({
          where: { menuItemId: menuItem.id, deletedAt: null },
        });

        if (availabilityCount === 0) {
          await prisma.menuItemAvailability.createMany({
            data: [DayOfWeek.SUNDAY, DayOfWeek.MONDAY, DayOfWeek.TUESDAY, DayOfWeek.WEDNESDAY, DayOfWeek.THURSDAY, DayOfWeek.FRIDAY, DayOfWeek.SATURDAY].map(
              (day) => ({
                menuItemId: menuItem.id,
                dayOfWeek: day,
                startTime: '08:00',
                endTime: '23:30',
              }),
            ),
          });
        }
      }
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
