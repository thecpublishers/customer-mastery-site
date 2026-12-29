import { PUBLISHER as P } from './config';
import { API } from '../lib/orders';
export const LEARN = [
  ['Read the feeling behind the behaviour', 'Understand customer emotions and why people act as they do.'],
  ['Move beyond the transaction', 'See what separates a single sale from a lasting relationship.'],
  ['Earn loyalty', 'Think about retention as something built through every interaction.'],
  ['Practise empathy', 'Create experiences that are meaningful and memorable.'],
  ['Spot disconnection', 'Learn why customers drift away from businesses.'],
  ['Build lasting value', 'Turn everyday contact into stronger emotional connection.'],
];
export const AUDIENCE = ['Entrepreneurs and business owners', 'Executives and managers', 'Marketing professionals', 'Sales and customer experience teams', 'Organisations and business teams', 'Students and aspiring leaders'];
export const AUTHOR = {
  name: 'Dr. Oluwakemi Abudu',
  bio: [
    'Dr. Oluwakemi Abudu is a strategist and HR leader with over 15 years of experience across e-commerce, logistics, retail and education. Her expertise covers people operations, organisational transformation and customer-centric growth.',
    'She is Founder and CEO of Bonzee Consulting, holds a PhD in Human Resources Management, and has credentials including PMP, HRD, QAQC and CSEI.',
  ],
};
export const FAQ: [string, string][] = [
  ['What is the book about?', 'The emotional art of business: understanding customers, building loyalty and turning transactions into relationships.'],
  ['Who should read it?', 'Business owners, managers, marketing, sales and customer experience professionals, teams and students.'],
  ['How do the paperback and e-book differ?', 'The paperback is a physical copy delivered to your address. The e-book is one digital copy and needs no address.'],
  ['What are the paperback prices?', 'One to four copies cost ₦15,000 each. Five copies cost ₦35,000 total. Each additional copy from the sixth is ₦7,000. A 7.5% VAT charge is added to the product subtotal.'],
  ['Is paperback delivery free?', 'Yes. Delivery is free nationwide. Estimated delivery is 5 days within Abuja and the North Central region, and 10 days in other parts of Nigeria.'],
  ['How do I pay by bank transfer?', API ? 'Choose bank transfer, place your order, pay the exact VAT-inclusive amount to the account shown and use your order reference as the narration.' : 'Bank transfer ordering is currently unavailable.'],
  ['How will I receive the e-book?', P.ebookInfo || 'The e-book delivery method will be confirmed by the publisher after the order is received.'],
  ['How do I contact the publisher?', [P.email, P.phone].filter(Boolean).join(' or ') || 'Publisher contact details are not yet available.'],
];
