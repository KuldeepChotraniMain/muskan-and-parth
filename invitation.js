// Invitation text. Use local Udaipur time (24-hour HH:MM) for each event.
// See REVIEW.md for uncertain readings of the handwritten names.
const invitation = {
  bride: {
    first: 'Muskan',
    surname: 'Tulsija',
    parents: 'Mrs. Varsha and Mr. Sachin Tulsija',
    grandparents: 'Late Shri Mangaram Ji Tulsija and Late Smt. Laxmi Devi Tulsija',
  },
  groom: {
    first: 'Parth',
    surname: 'Nachani',
    parents: 'Mrs. Varsha and Mr. Sachin Tulsija',
    grandparents: 'Shri Pushkar Lal Ji Nachani and Smt. Padma Devi Nachani'
  },
  invocation: 'With the blessings of Lord Ganesha',
  blessing: 'By the grace of God and with the blessings of our elders,',
  request:
    'together with their families, request the honour of your presence at the wedding celebration of their granddaughter',
  closing: 'Together with our families, we invite you to celebrate the beginning of our forever.',
  thanks: 'Your presence will make our day even more special.',
  venue: 'Seasons Park',
  address: 'Ahmedabad Highway, opposite IIM, Udaipur, Sethji Ki Kundal, Rajasthan 313002, India',
  events: [
    {
      date: '2027-03-03',
      time: '12:30',
      title: 'Carnival',
      onwards: true,
      scene: 0,
    },
    {
      date: '2027-03-03',
      time: '20:30',
      title: 'Cocktail & Sangeet',
      detail: 'Ring Ceremony',
      onwards: true,
      scene: 1,
    },
    {
      date: '2027-03-04',
      time: '13:00',
      title: 'Baraat Swagat',
      detail: 'Welcome of the wedding procession',
      scene: 2,
    },
    {
      date: '2027-03-04',
      time: '15:00',
      title: 'Wedding',
      detail: 'Pheras',
      scene: 3,
    },
    {
      date: '2027-03-04',
      time: '20:00',
      title: 'Reception',
      onwards: true,
      scene: 4,
    },
  ],
  family: [
    {
      title: 'The Tulsija Family',
      groups: [
        [
          'Best compliments from',
          'Late Smt. Vimla Devi & Late Shri Jaypal Das Ji Tulsija',
          'Smt. Bharti Devi & Shri Rajkumar Ji Tulsija',
          'Smt. Mala Devi & Shri Ashok Kumar Tulsija',
          'Smt. Madhuri Devi & Late Shri Kamal Tulsija',
        ],
        [
          'Warm regards',
          'Mrs. Aastha & Mr. Dheeraj Tulsija',
          'Mrs. Aarti & Mr. Suresh Chhabra',
          'Mrs. Poonam & Mr. Chandra Prakash Taluja',
        ],
        [
          'Love and blessings from Muskan’s maternal family',
          'Smt. Kanta Devi & Late Shri Lalchand Ji Motwani (Neemuch)',
          'Smt. Lavisha & Late Shri Ravi Motwani',
          'Smt. Akshara & Shri Manish Motwani',
          'Riddhi, Saksham & Siddharth',
          'Late Prem (Pinky), Vinod, Gaurav, Swaroop, Anup, Jay & Hardik',
        ],
        [
          'With love and a special request from',
          'Himanshu, Anmol & Sabhya',
          'Karan & Mehar Chhabra',
          'Ishika & Sahil Wadhwani',
          'Piyush & Puneet',
        ],
      ],
    },
  ],
  // Optional. Include country code, digits only. Blank opens WhatsApp's recipient picker.
  whatsappNumber: '',
}
