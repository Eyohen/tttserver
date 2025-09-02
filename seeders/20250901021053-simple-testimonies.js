'use strict';

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcrypt');

module.exports = {
  async up(queryInterface, Sequelize) {
    // First, create a demo user that we'll use for all testimonies
    const demoUserId = uuidv4();
    const hashedPassword = await bcrypt.hash('password123', 12);

    await queryInterface.bulkInsert('Users', [{
      id: demoUserId,
      firstName: 'John',
      lastName: 'Testimony',
      email: 'testimonies@demo.com',
      password: hashedPassword,
      role: 'user',
      isActive: true,
      isEmailVerified: true,
      country: 'United States',
      city: 'Demo City',
      createdAt: new Date(),
      updatedAt: new Date()
    }]);

    // Get existing categories or create default ones
    let categoryIds = {};
    
    // Try to get existing categories first
    try {
      const [categories] = await queryInterface.sequelize.query(
        "SELECT id, name FROM \"Categories\" ORDER BY \"sortOrder\" ASC;"
      );
      
      if (categories.length > 0) {
        categories.forEach(cat => {
          categoryIds[cat.name] = cat.id;
        });
      }
    } catch (error) {
      console.log('No categories found, will use first available category');
    }

    // If no categories exist, create a default one
    if (Object.keys(categoryIds).length === 0) {
      const defaultCategoryId = uuidv4();
      await queryInterface.bulkInsert('Categories', [{
        id: defaultCategoryId,
        name: 'General',
        description: 'General testimonies',
        color: '#f59e0b',
        sortOrder: 1,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }]);
      categoryIds['General'] = defaultCategoryId;
    }

    // Use the first available category ID
    const firstCategoryId = Object.values(categoryIds)[0];

    const testimonies = [
      {
        id: uuidv4(),
        title: 'Healed from Chronic Pain After 5 Years',
        type: 'written',
        content: 'For five long years, I battled with chronic back pain that doctors said would never fully heal. The pain affected every aspect of my life - my work, relationships, and faith. I had tried everything: physical therapy, medications, surgeries, but nothing gave lasting relief. One Sunday morning, during prayer at our church, I felt God\'s presence in a powerful way. As the pastor prayed for healing, I felt warmth flow through my back. The pain that had been my constant companion for years simply vanished. That was three years ago, and I haven\'t had chronic pain since. God is still in the healing business, and He reminded me that His power is greater than any medical diagnosis.',
        videoUrl: null,
        userId: demoUserId,
        categoryId: firstCategoryId,
        status: 'approved',
        approvedBy: demoUserId,
        approvedAt: new Date(),
        rejectionReason: null,
        isFeatured: true,
        viewCount: 450,
        tags: '["healing", "chronic pain", "prayer", "miracle"]',
        location: 'Austin, Texas',
        dateOfExperience: '2022-03-15',
        isAnonymous: false,
        allowComments: true,
        meta: '{"readingTime": 2, "wordCount": 145}',
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      },

      {
        id: uuidv4(),
        title: 'From Atheist to Believer: My Journey to Faith',
        type: 'written',
        content: 'I was raised in a household where faith was mocked and religion was seen as a crutch for the weak. I proudly called myself an atheist through college and into my early career as a scientist. Everything changed during a mission trip to Honduras that my girlfriend convinced me to join. I went reluctantly, planning to help with medical aid while internally rolling my eyes at the religious activities. But seeing the joy, peace, and love of the local believers challenged everything I believed. One evening, a young boy who had lost his parents asked me to pray with him. As I fumbled through a prayer I didn\'t believe in, something supernatural happened. I felt the presence of God so clearly that I couldn\'t deny it. That night, I surrendered my life to Jesus Christ. Science didn\'t become my enemy - it became a way to appreciate God\'s incredible creation.',
        videoUrl: null,
        userId: demoUserId,
        categoryId: firstCategoryId,
        status: 'approved',
        approvedBy: demoUserId,
        approvedAt: new Date(),
        rejectionReason: null,
        isFeatured: true,
        viewCount: 567,
        tags: '["salvation", "atheist", "science", "mission trip", "conversion"]',
        location: 'San Francisco, California',
        dateOfExperience: '2020-07-10',
        isAnonymous: false,
        allowComments: true,
        meta: '{"readingTime": 3, "wordCount": 198}',
        createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000)
      },

      {
        id: uuidv4(),
        title: 'God Provided When We Lost Everything',
        type: 'written',
        content: 'When my husband was laid off from his job of 15 years, we faced the scariest financial situation of our lives. With three young children and a mortgage, our savings quickly dwindled. We were too proud to ask for help initially, but as the bills piled up, we had no choice but to humble ourselves. Our church family rallied around us in amazing ways. Anonymous grocery deliveries appeared on our doorstep, someone secretly paid our electric bill, and job leads came from unexpected sources. The most amazing provision came when a family in our church offered to pay three months of our mortgage - no strings attached. During those six months of unemployment, we never missed a meal, never lost our home, and our faith grew stronger. My husband eventually found an even better job.',
        videoUrl: null,
        userId: demoUserId,
        categoryId: firstCategoryId,
        status: 'approved',
        approvedBy: demoUserId,
        approvedAt: new Date(),
        rejectionReason: null,
        isFeatured: false,
        viewCount: 289,
        tags: '["provision", "unemployment", "church family", "financial crisis"]',
        location: 'Phoenix, Arizona',
        dateOfExperience: '2019-11-03',
        isAnonymous: false,
        allowComments: true,
        meta: '{"readingTime": 2, "wordCount": 165}',
        createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000)
      },

      {
        id: uuidv4(),
        title: 'Freedom from Addiction Through Faith',
        type: 'written',
        content: 'My struggle with alcohol addiction nearly destroyed my life and family. For years, I tried to quit on my own strength but kept failing. The shame was overwhelming. One night, at my lowest point, I cried out to God for help. I told Him I was powerless and needed His strength. Something changed that night - not instantly, but gradually. Through prayer, Christian counseling, and the support of my church family, God gave me the strength to overcome what I couldn\'t defeat alone. Today, I\'m celebrating five years of sobriety and have a restored relationship with my family. God can break any chain that binds us.',
        videoUrl: null,
        userId: demoUserId,
        categoryId: firstCategoryId,
        status: 'approved',
        approvedBy: demoUserId,
        approvedAt: new Date(),
        rejectionReason: null,
        isFeatured: true,
        viewCount: 623,
        tags: '["deliverance", "addiction", "recovery", "freedom", "counseling"]',
        location: 'Atlanta, Georgia',
        dateOfExperience: '2020-02-14',
        isAnonymous: true,
        allowComments: true,
        meta: '{"readingTime": 2, "wordCount": 134}',
        createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000)
      },

      {
        id: uuidv4(),
        title: 'How Jesus Changed My Life - Video Testimony',
        type: 'video',
        content: null,
        videoUrl: 'https://www.youtube.com/watch?v=sample-testimony-1',
        userId: demoUserId,
        categoryId: firstCategoryId,
        status: 'approved',
        approvedBy: demoUserId,
        approvedAt: new Date(),
        rejectionReason: null,
        isFeatured: false,
        viewCount: 156,
        tags: '["salvation", "video testimony", "transformation"]',
        location: 'Houston, Texas',
        dateOfExperience: '2022-05-20',
        isAnonymous: false,
        allowComments: true,
        meta: '{"platform": "YouTube", "duration": "8:32"}',
        createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000)
      },

      {
        id: uuidv4(),
        title: 'Career Change Led by Faith',
        type: 'written',
        content: 'After 15 years in corporate finance, I felt God calling me to leave my high-paying job to become a teacher. It seemed financially irresponsible, but I couldn\'t shake the sense that God wanted me to impact young lives. Making this transition required tremendous faith and trust in God\'s provision. The first year was challenging financially, but I had never felt more fulfilled. Today, three years later, I love my new career and see how God is using me to influence the next generation. The financial sacrifice was worth it for the joy and purpose I now have.',
        videoUrl: null,
        userId: demoUserId,
        categoryId: firstCategoryId,
        status: 'pending',
        approvedBy: null,
        approvedAt: null,
        rejectionReason: null,
        isFeatured: false,
        viewCount: 0,
        tags: '["calling", "career change", "faith", "teaching"]',
        location: 'Seattle, Washington',
        dateOfExperience: '2023-08-15',
        isAnonymous: false,
        allowComments: true,
        meta: '{"readingTime": 2, "wordCount": 125}',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      }
    ];

    await queryInterface.bulkInsert('Testimonies', testimonies);
    
    console.log('✅ Successfully seeded 6 testimonies with demo user');
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Testimonies', null, {});
    await queryInterface.bulkDelete('Users', { email: 'testimonies@demo.com' }, {});
  }
};