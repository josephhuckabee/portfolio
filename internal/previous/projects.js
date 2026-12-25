// Order here determines the order in Work. Each project appears once.
const portfolioProjects = [
  {
    "slug": "historical-glass-museum",
    "title": "Historical Glass Museum Foundation",
    "categories": [
      "product-design"
    ],
    "type": "study",
    "description": "A photograph of the museum’s Victorian home welcomes visitors. Separate paths for planning a visit and supporting the collection put hours, directions, and membership within reach.",
    "tags": [
      "UX / UI",
      "Information architecture",
      "Accessibility"
    ],
    "image": "images/web-design/historical-glass-museum.jpg",
    "alt": "The museum’s blue Victorian home beside visitor and support links on the homepage.",
    "live": "https://historicalglassmuseum.com/",
    "github": "https://github.com/josephhuckabee/historic_glass_museum_foundation"
  },
  {
    "slug": "selected-logos",
    "title": "Selected Logos",
    "categories": [
      "art-direction"
    ],
    "type": "gallery",
    "tags": [
      "Brand identity",
      "Typography",
      "Logo design"
    ],
    "description": "Four marks for technology, cycling, nightlife, and art. Each uses a different relationship between type, color, and symbol.",
    "image": "devs_logo.png",
    "alt": "Devs wordmark on a yellow and orange glow.",
    "pieces": [
      {
        "title": "Devs",
        "image": "devs_logo.png",
        "alt": "Rounded black Devs lettering above “your future is in tech” on a glowing yellow field.",
        "caption": "Rounded letterforms and a bright yellow glow give the technology wordmark a playful, futuristic tone."
      },
      {
        "title": "NYC Bike Riders",
        "image": "bike_logo.png",
        "alt": "NYC Bike Riders logo with green spokes and the line “For a better and safer tomorrow”.",
        "caption": "A bicycle wheel doubles as a graphic symbol for the cycling alliance. Green spokes draw attention to a single segment of the wheel."
      },
      {
        "title": "Dusk Til Dawn",
        "image": "images/art-direction/dusk-still.png",
        "motion": "pinkdust.gif",
        "alt": "Dusk Til Dawn in wide lettering with a blue-to-pink gradient.",
        "caption": "The event wordmark combines neon color, a horizontal composition, and motion to evoke nightlife."
      },
      {
        "title": "Xplor",
        "image": "xxpp.png",
        "alt": "Xplor wordmark with concentric yellow circles around the X and the line “making art more social”.",
        "caption": "A compact mark grows out of the first letter. Concentric rings frame the X and leave the rest of the wordmark open."
      }
    ]
  },
  {
    "slug": "hair-color-portfolio",
    "title": "Hair Color Portfolio",
    "categories": [
      "product-design"
    ],
    "type": "study",
    "description": "Full-width photography puts color and texture first. Visitors can enlarge individual images, compare services, and get in touch from the same site.",
    "tags": [
      "Interaction design",
      "Responsive design",
      "Photography"
    ],
    "image": "images/web-design/hair-color-portfolio.jpg",
    "alt": "A full-width gallery of three hair color portraits with links to the portfolio and contact page.",
    "live": "https://josephhuckabee.com",
    "github": "https://github.com/josephhuckabee/josephhuckabeehair"
  },
  {
    "slug": "pet-pricing",
    "title": "Pet Pricing",
    "categories": [
      "art-direction"
    ],
    "type": "editorial",
    "tags": [
      "Brand identity",
      "Typography",
      "Visual storytelling"
    ],
    "description": "Pet Places is a pet-service pricing concept. Its identity pairs a warm portrait with a plain-language promise to make service costs easier to understand.",
    "image": "images/art-direction/pet-pricing.jpg",
    "alt": "Pet Places identity board with a dog portrait, color palette, and typography samples.",
    "pieces": [
      {
        "title": "Pet Places",
        "image": "petplaces_port.jpeg",
        "alt": "Pet Places brand board with four color swatches, type samples, and a close-up of a dog.",
        "caption": "The board pairs a close crop of a dog’s face with a short statement about making pet service prices transparent."
      },
      {
        "title": "Color palette",
        "caption": "Peach lettering stands out against charcoal. A pale background gives the type samples and photography room."
      },
      {
        "title": "Typography",
        "caption": "Bebas Neue Regular sets the headlines, Inter Medium carries the body copy, and Lora Regular distinguishes reviews."
      }
    ]
  },
  {
    "slug": "sirius",
    "title": "Sirius",
    "categories": [
      "product-design"
    ],
    "type": "study",
    "description": "A star field and contrasting type introduce a guide to astronomy. Readers can explore by topic or sort space news by date, title, and publisher.",
    "tags": [
      "Information architecture",
      "Editorial design",
      "Interaction design"
    ],
    "image": "images/web-design/sirius.jpg",
    "alt": "The Sirius homepage with a star field, astronomy navigation, and a central introduction.",
    "live": "https://sirius2-0.vercel.app",
    "github": "https://github.com/josephhuckabee/sirius2.0"
  },
  {
    "slug": "anthropos",
    "title": "Anthropos",
    "categories": [
      "product-design"
    ],
    "type": "study",
    "description": "A housing advocacy site for New Yorkers pairs a high-contrast campaign page with resources organized by need. Visitors can find housing support or look up their representatives.",
    "tags": [
      "Civic design",
      "Information architecture",
      "Responsive design"
    ],
    "image": "images/web-design/anthropos.jpg",
    "alt": "The Anthropos housing advocacy homepage with a yellow headline and black-and-white photography.",
    "live": "https://splendid-seahorse-722b05.netlify.app",
    "github": "https://github.com/josephhuckabee/HousingIsARight"
  }
];

if (typeof module !== "undefined") module.exports = portfolioProjects;
