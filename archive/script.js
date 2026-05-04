const hoverCards = document.querySelectorAll('.hover-card');
const databaseStatus = document.getElementById('database-status');
const learnButton = document.getElementById('learn-button');
const joinButton = document.getElementById('join-button');
const showDatabaseButton = document.getElementById('show-database');

hoverCards.forEach((card) => {
  card.addEventListener('mouseenter', () => {
    card.classList.add('hover-active');
  });
  card.addEventListener('mouseleave', () => {
    card.classList.remove('hover-active');
  });
});

learnButton.addEventListener('click', () => {
  alert('Great choice! Scroll down to learn about chess rules, tactics, and checkmates.');
});

joinButton.addEventListener('click', () => {
  alert('Welcome! The club meets on Wednesdays after school — add your email or ask your instructor to join.');
});

showDatabaseButton.addEventListener('click', () => {
  databaseStatus.textContent = 'Loading database...';
  fetch('data/database.json')
    .then((response) => {
      if (!response.ok) {
        throw new Error('Database file not found.');
      }
      return response.json();
    })
    .then((data) => {
      databaseStatus.textContent = `Loaded database: ${data.clubName} has ${data.members.length} members and ${data.meetings.length} upcoming meetings.`;
    })
    .catch((error) => {
      databaseStatus.textContent = `Could not load database. Check that the site is served over HTTP and the file exists in data/database.json.`;
      console.error(error);
    });
});

function togglePanel(panelId) {
  const panel = document.getElementById(panelId);
  if (!panel) return;
  panel.classList.toggle('hidden');
}

// Scroll-triggered animations
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, observerOptions);

// Apply fade-in to all sections
document.querySelectorAll('section').forEach(section => {
  section.classList.add('fade-in');
  observer.observe(section);
});

// Scroll progress bar
window.addEventListener('scroll', () => {
  const scrollTop = window.pageYOffset;
  const docHeight = document.body.offsetHeight - window.innerHeight;
  const scrollPercent = (scrollTop / docHeight) * 100;
  document.getElementById('scroll-progress').style.width = scrollPercent + '%';
});

// Dynamic scaling effect based on scroll position
function updateSectionScales() {
  const sections = document.querySelectorAll('section');
  const viewportHeight = window.innerHeight;
  const scrollY = window.scrollY;
  const viewportCenter = scrollY + viewportHeight / 2;

  sections.forEach((section, index) => {
    const rect = section.getBoundingClientRect();
    const sectionTop = rect.top + scrollY;
    const sectionCenter = sectionTop + rect.height / 2;
    const distanceFromCenter = Math.abs(viewportCenter - sectionCenter);
    const maxDistance = viewportHeight / 2;

    // Calculate scale: 1 when at center, smaller when farther away
    let scale = Math.max(0.8, 1 - (distanceFromCenter / maxDistance) * 0.2);

    // If section is above viewport, make it even smaller
    if (sectionCenter < scrollY) {
      scale = Math.max(0.7, scale * 0.9);
    }

    // If section is below viewport, keep it slightly smaller
    if (sectionCenter > scrollY + viewportHeight) {
      scale = Math.max(0.85, scale * 0.95);
    }

    section.style.transform = `scale(${scale})`;
  });
}

// Update scales on scroll and resize
window.addEventListener('scroll', updateSectionScales);
window.addEventListener('resize', updateSectionScales);

// Initial call
updateSectionScales();

// Brush trail effect
class BrushTrail {
  constructor() {
    this.canvas = document.getElementById('brush-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.trail = [];
    this.maxTrailLength = 25; // Increased for smoother hover trails
    this.fadeTime = 1500; // Slightly longer fade for hover effect

    this.resizeCanvas();
    this.bindEvents();
    this.animate();
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  bindEvents() {
    window.addEventListener('resize', () => this.resizeCanvas());

    // Track mouse movement for hover effect (no click required)
    document.addEventListener('mousemove', (e) => {
      this.addPoint(e.clientX, e.clientY);
    });

    // Clear trail when mouse leaves the window
    document.addEventListener('mouseleave', () => {
      // Gradually fade out the trail when mouse leaves
      setTimeout(() => {
        this.trail = [];
      }, 100);
    });
  }

  addPoint(x, y) {
    this.trail.push({
      x: x,
      y: y,
      timestamp: Date.now()
    });

    // Keep trail length manageable
    if (this.trail.length > this.maxTrailLength) {
      this.trail.shift();
    }
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const currentTime = Date.now();

    // Remove old points
    this.trail = this.trail.filter(point => 
      currentTime - point.timestamp < this.fadeTime
    );

    // Draw the trail
    if (this.trail.length > 1) {
      this.ctx.strokeStyle = '#8a7cff'; // Light purple color between blue and purple
      this.ctx.lineWidth = 9; // 3x thicker (was 3)
      this.ctx.lineCap = 'round';
      this.ctx.lineJoin = 'round';
      this.ctx.globalCompositeOperation = 'source-over';

      this.ctx.beginPath();

      for (let i = 0; i < this.trail.length - 1; i++) {
        const point = this.trail[i];
        const nextPoint = this.trail[i + 1];
        const age = currentTime - point.timestamp;
        const opacity = Math.max(0, 1 - (age / this.fadeTime));

        if (i === 0) {
          this.ctx.moveTo(point.x, point.y);
        } else {
          // Create smooth curves between points
          const midX = (point.x + nextPoint.x) / 2;
          const midY = (point.y + nextPoint.y) / 2;
          this.ctx.quadraticCurveTo(point.x, point.y, midX, midY);
        }

        // Set opacity for this segment
        this.ctx.globalAlpha = opacity;
      }

      this.ctx.stroke();
      this.ctx.globalAlpha = 1;
    }

    requestAnimationFrame(() => this.animate());
  }
}

// Initialize brush trail when page loads
document.addEventListener('DOMContentLoaded', () => {
  new BrushTrail();
});
