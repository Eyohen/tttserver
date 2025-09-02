'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface, Sequelize) {
    // Create a demo user first if one doesn't exist
    const demoUserId = uuidv4();
    
    // Insert demo user (this will be our testimony author)
    await queryInterface.bulkInsert('Users', [{
      id: demoUserId,
      firstName: 'Demo',
      lastName: 'User',
      email: 'demo@theythattestify.com',
      password: '$2b$12$LQv3c1yqBkVHDjLGMQ2RFO.9dG7z1G9qT4wK1oK0oK0oK0oK0oK0oO', // hashed "password123"
      role: 'user',
      isActive: true,
      isEmailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }], {
      ignoreDuplicates: true
    });

    // Get category IDs - create them if they don't exist
    const categories = {
      'Healing': uuidv4(),
      'Salvation': uuidv4(),
      'Provision': uuidv4(),
      'Deliverance': uuidv4(),
      'Restoration': uuidv4(),
      'Miracles': uuidv4(),
      'Other': uuidv4()
    };

    // Insert categories if they don't exist
    const categoryInserts = Object.entries(categories).map(([name, id]) => ({
      id,
      name,
      description: `Testimonies about ${name.toLowerCase()}`,
      color: name === 'Healing' ? '#10b981' : name === 'Salvation' ? '#f59e0b' : '#6b7280',
      sortOrder: Object.keys(categories).indexOf(name) + 1,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }));

    await queryInterface.bulkInsert('Categories', categoryInserts, {
      ignoreDuplicates: true
    });

    const testimonies = [
      {
        id: uuidv4(),
        title: 'Healed from Chronic Pain After 5 Years',
        type: 'written',
        content: 'For five long years, I battled with chronic back pain that doctors said would never fully heal. The pain affected every aspect of my life - my work, relationships, and faith. I had tried everything: physical therapy, medications, surgeries, but nothing gave lasting relief. One Sunday morning, during prayer at our church, I felt God\'s presence in a powerful way. As the pastor prayed for healing, I felt warmth flow through my back. The pain that had been my constant companion for years simply vanished. That was three years ago, and I haven\'t had chronic pain since. God is still in the healing business, and He reminded me that His power is greater than any medical diagnosis.',
        videoUrl: null,
        userId: demoUserId,
        categoryId: categories['Healing'],
        status: 'approved',
        approvedBy: demoUserId,
        approvedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        isFeatured: true,
        viewCount: 450,
        tags: JSON.stringify(['healing', 'chronic pain', 'prayer', 'miracle']),
        location: 'Austin, Texas',
        dateOfExperience: '2022-03-15',
        isAnonymous: false,
        allowComments: true,
        meta: JSON.stringify({ readingTime: 2, wordCount: 145 }),
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      },
      
      {
        id: uuidv4(),
        title: 'From Atheist to Believer: My Journey to Faith',
        type: 'written',
        content: 'I was raised in a household where faith was mocked and religion was seen as a crutch for the weak. I proudly called myself an atheist through college and into my early career as a scientist. I believed that science had all the answers and that faith was incompatible with reason. Everything changed during a mission trip to Honduras that my girlfriend (now wife) convinced me to join. I went reluctantly, planning to help with medical aid while internally rolling my eyes at the "religious stuff." But seeing the joy, peace, and love of the local believers - people who had so little materially but were rich in spirit - challenged everything I believed. One evening, a young boy who had lost his parents asked me to pray with him. As I fumbled through a prayer I didn\'t believe in, something supernatural happened. I felt the presence of God so clearly that I couldn\'t deny it. That night, I surrendered my life to Jesus Christ.',
        videoUrl: null,
        userId: demoUserId,
        categoryId: categories['Salvation'],
        status: 'approved',
        approvedBy: demoUserId,
        approvedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        isFeatured: true,
        viewCount: 567,
        tags: JSON.stringify(['salvation', 'atheist', 'science', 'mission trip']),
        location: 'San Francisco, California',
        dateOfExperience: '2020-07-10',
        isAnonymous: false,
        allowComments: true,
        meta: JSON.stringify({ readingTime: 3, wordCount: 198 }),
        createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000)
      },

      {
        id: uuidv4(),
        title: 'God Provided When We Lost Everything',
        type: 'written',
        content: 'When my husband was laid off from his job of 15 years, we faced the scariest financial situation of our lives. With three young children and a mortgage, our savings quickly dwindled. We were too proud to ask for help initially, but as the bills piled up and eviction notices arrived, we had no choice but to humble ourselves. Our church family rallied around us in ways we never expected. Anonymous grocery deliveries appeared on our doorstep, someone secretly paid our electric bill, and job leads came from unexpected sources. The most amazing provision came when a family in our church offered to pay three months of our mortgage - no strings attached. During those six months of unemployment, we never missed a meal, never lost our home, and our faith grew stronger. My husband eventually found an even better job, and we learned that God truly provides for His children.',
        videoUrl: null,
        userId: demoUserId,
        categoryId: categories['Provision'],
        status: 'approved',
        approvedBy: demoUserId,
        approvedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        isFeatured: false,
        viewCount: 289,
        tags: JSON.stringify(['provision', 'unemployment', 'church family', 'financial crisis']),
        location: 'Phoenix, Arizona',
        dateOfExperience: '2019-11-03',
        isAnonymous: false,
        allowComments: true,
        meta: JSON.stringify({ readingTime: 3, wordCount: 175 }),
        createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000)
      },

      {
        id: uuidv4(),
        title: 'Freedom from a 10-Year Addiction',
        type: 'written',
        content: 'My addiction to alcohol nearly destroyed my life, my marriage, and my relationship with my children. For ten years, I struggled in secret, functioning during the day but drowning my pain at night. I had tried rehab twice, attended AA meetings, and made countless promises to quit, but nothing worked long-term. My wife gave me an ultimatum: get help or she would leave with the kids. That night, alone in my garage, I cried out to God like never before. I begged Him to take this addiction from me because I was powerless to overcome it alone. Something supernatural happened that night - the craving that had controlled me for a decade simply disappeared. When I woke up the next morning, for the first time in years, I didn\'t want a drink. It\'s been five years since that night, and I haven\'t touched alcohol since. God didn\'t just remove the addiction; He restored my marriage and gave me a ministry helping other men find freedom.',
        videoUrl: null,
        userId: demoUserId,
        categoryId: categories['Deliverance'],
        status: 'approved',
        approvedBy: demoUserId,
        approvedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
        isFeatured: true,
        viewCount: 623,
        tags: JSON.stringify(['deliverance', 'addiction', 'alcohol', 'freedom', 'recovery']),
        location: 'Atlanta, Georgia',
        dateOfExperience: '2020-02-14',
        isAnonymous: true,
        allowComments: true,
        meta: JSON.stringify({ readingTime: 3, wordCount: 201 }),
        createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000)
      },

      {
        id: uuidv4(),
        title: 'Miraculous Recovery from Terminal Cancer',
        type: 'written',
        content: 'In March 2023, doctors diagnosed me with stage 4 pancreatic cancer and gave me 3-6 months to live. The tumor was inoperable, and chemotherapy offered only a slim chance of extending my life. My family was devastated, and honestly, I was terrified. But our church family surrounded us with prayer, and people from around the world began praying for a miracle. During one particularly difficult night of chemo, I felt God\'s presence so strongly that I knew everything would be okay. My next scan showed something the doctors couldn\'t explain - the tumor had shrunk by 60%. They decided to attempt surgery after all. When they operated, what remained came out easily, with clean margins. The pathology report showed no living cancer cells. My oncologist said it was the most remarkable recovery he\'d seen in 25 years. Today, I\'m cancer-free and using my second chance at life to share God\'s goodness.',
        videoUrl: null,
        userId: demoUserId,
        categoryId: categories['Miracles'],
        status: 'approved',
        approvedBy: demoUserId,
        approvedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        isFeatured: true,
        viewCount: 789,
        tags: JSON.stringify(['miracle', 'cancer', 'healing', 'prayer', 'testimony']),
        location: 'Jacksonville, Florida',
        dateOfExperience: '2023-10-15',
        isAnonymous: false,
        allowComments: true,
        meta: JSON.stringify({ readingTime: 3, wordCount: 223 }),
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)
      },

      {
        id: uuidv4(),
        title: 'How Jesus Changed My Life in Prison',
        type: 'video',
        content: null,
        videoUrl: 'https://www.youtube.com/watch?v=sample-video-1',
        userId: demoUserId,
        categoryId: categories['Salvation'],
        status: 'approved',
        approvedBy: demoUserId,
        approvedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
        isFeatured: false,
        viewCount: 156,
        tags: JSON.stringify(['salvation', 'prison', 'transformation', 'second chances']),
        location: 'Houston, Texas',
        dateOfExperience: '2022-05-20',
        isAnonymous: false,
        allowComments: true,
        meta: JSON.stringify({ platform: 'YouTube', duration: '8:32' }),
        createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000)
      },

      {
        id: uuidv4(),
        title: 'God\'s Guidance in Career Change',
        type: 'written',
        content: 'After 15 years in corporate finance, I felt God calling me to leave my high-paying job to become a teacher. It seemed crazy from a financial perspective, but I couldn\'t shake the sense that God wanted me to impact young lives. Making this transition required tremendous faith and trust in God\'s provision. The first year was challenging financially, but I had never felt more fulfilled. Today, three years later, I love my new career and see how God is using me to influence the next generation. The financial sacrifice was worth it for the joy and purpose I now have in serving others.',
        videoUrl: null,
        userId: demoUserId,
        categoryId: categories['Other'],
        status: 'pending',
        approvedBy: null,
        approvedAt: null,
        isFeatured: false,
        viewCount: 0,
        tags: JSON.stringify(['calling', 'career change', 'faith', 'teaching']),
        location: 'Seattle, Washington',
        dateOfExperience: '2023-08-15',
        isAnonymous: false,
        allowComments: true,
        meta: JSON.stringify({ readingTime: 2, wordCount: 135 }),
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      }
    ];

    await queryInterface.bulkInsert('Testimonies', testimonies);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Testimonies', null, {});
    await queryInterface.bulkDelete('Users', { email: 'demo@theythattestify.com' }, {});
  }
};