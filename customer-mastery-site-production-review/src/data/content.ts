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
// Source: back cover of the supplied book mockup.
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
  ['How does the five-copy bundle work?', 'You get five paperbacks for ₦35,000 in total (₦7,000 each).'],
  ['How do I pay by bank transfer?', API ? 'Choose bank transfer, place your order, pay the exact amount to the account shown and use your order reference as the narration.' : 'Bank transfer is not live yet. Please do not send any money until online ordering opens.'],
  ['How will my paperback be delivered?', P.deliveryInfo || 'Delivery method, rates and timing are still to be confirmed by the publisher.'],
  ['How will I receive the e-book?', P.ebookInfo || 'The e-book delivery method is still to be confirmed by the publisher.'],
  ['How do I contact the publisher?', [P.email, P.phone].filter(Boolean).join(' or ') || 'Publisher contact details are not yet available.'],
];
