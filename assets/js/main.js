// main.js

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const nav = document.querySelector('#navbar > div');
    if (window.scrollY > 20) {
        nav.classList.add('nav-scrolled');
        nav.classList.remove('rounded-b-2xl', 'mt-2', 'mx-2', 'lg:mx-auto');
    } else {
        nav.classList.remove('nav-scrolled');
        nav.classList.add('rounded-b-2xl', 'mt-2', 'mx-2', 'lg:mx-auto');
    }
});

// --- Cost Estimator Logic ---
const BASE_PRICES = {
    'infra': 150,
    'bot': 100,
    'web': 300,
    'api': 200
};

const COMPLEXITY_MULTIPLIERS = {
    '1': 1,      // Basic
    '2': 1.5,    // Standard
    '3': 2.5     // Advanced
};

function calculateEstimate() {
    const serviceType = document.querySelector('input[name="service_type"]:checked').value;
    const complexity = document.getElementById('complexity').value;
    const turnaround = document.getElementById('turnaround').value;

    let basePrice = BASE_PRICES[serviceType];
    let total = basePrice * COMPLEXITY_MULTIPLIERS[complexity];

    // Rush multiplier
    if (turnaround === 'rush') {
        total *= 1.5;
    }

    // Format output
    const formattedTotal = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0
    }).format(total);

    // Animate the update
    const estimateEl = document.getElementById('estimate_total');
    estimateEl.style.opacity = '0.5';
    setTimeout(() => {
        estimateEl.textContent = formattedTotal;
        estimateEl.style.opacity = '1';
    }, 150);

    // Update hidden field for form submission
    document.getElementById('form_estimate').value = `${serviceType} | Comp: ${complexity} | Time: ${turnaround} | Est: ${formattedTotal}`;
}

// Initial calculation
document.addEventListener('DOMContentLoaded', calculateEstimate);


// --- Portfolio Modal Logic ---
const projectData = {
    'project1': {
        title: 'Aura Network Core',
        tags: ['Infrastructure', 'BungeeCord', 'Redis', 'Docker'],
        image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2070&auto=format&fit=crop',
        description: 'Designed and deployed a highly available Minecraft network infrastructure supporting 1,000+ concurrent players. Utilized Docker Swarm for service orchestration and Redis for cross-server synchronization.',
        github: 'https://github.com/V7v2'
    },
    'project2': {
        title: 'ModGuard Bot',
        tags: ['Discord.js', 'Node.js', 'MongoDB', 'React'],
        image: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=2070&auto=format&fit=crop',
        description: 'A comprehensive Discord moderation and utility bot serving over 50,000 users. Features include an automated warning system, web dashboard for configuration, and advanced logging.',
        github: 'https://github.com/V7v2'
    },
    'project3': {
        title: 'Nexus Dashboard',
        tags: ['Next.js', 'Tailwind', 'PostgreSQL', 'Prisma'],
        image: 'https://images.unsplash.com/photo-1627398225058-f4f408731b5f?q=80&w=2070&auto=format&fit=crop',
        description: 'A custom web application built to manage user subscriptions and service analytics. Integrated with Stripe for payments and featured a sleek, dark-mode focused UI.',
        github: 'https://github.com/V7v2'
    }
};

function openModal(projectId) {
    const data = projectData[projectId];
    if (!data) return;

    const modalDataEl = document.getElementById('modalData');
    
    // Generate tags HTML
    const tagsHtml = data.tags.map(tag => 
        `<span class="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs text-slate-300">${tag}</span>`
    ).join('');

    // Generate Modal Content
    modalDataEl.innerHTML = `
        <div class="h-64 sm:h-80 w-full rounded-t-2xl bg-slate-800 relative overflow-hidden">
            <img src="${data.image}" alt="${data.title}" class="object-cover w-full h-full opacity-60">
            <div class="absolute inset-0 bg-gradient-to-t from-dark to-transparent"></div>
            <div class="absolute bottom-6 left-8">
                <h3 class="text-3xl font-heading font-bold text-white mb-3">${data.title}</h3>
                <div class="flex flex-wrap gap-2">
                    ${tagsHtml}
                </div>
            </div>
        </div>
        <div class="p-8">
            <h4 class="text-xl font-semibold text-white mb-4">Project Overview</h4>
            <p class="text-slate-400 leading-relaxed mb-8">${data.description}</p>
            <div class="flex gap-4">
                <a href="${data.github}" target="_blank" class="px-6 py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl font-medium transition-colors flex items-center gap-2 border border-white/10">
                    <i class="fa-brands fa-github text-xl"></i> View Repository
                </a>
            </div>
        </div>
    `;

    const modal = document.getElementById('portfolioModal');
    modal.classList.remove('hidden');
    // Prevent background scrolling
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('portfolioModal');
    modal.classList.add('hidden');
    document.body.style.overflow = 'auto';
}

// Close on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});


// --- Form Submission Logic ---
document.getElementById('contactForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = document.getElementById('submitBtn');
    const statusEl = document.getElementById('formStatus');
    const originalBtnText = submitBtn.innerHTML;

    // Loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> <span class="ml-2">Sending...</span>';
    submitBtn.classList.add('opacity-75', 'cursor-not-allowed');

    const payload = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        message: document.getElementById('message').value,
        estimateData: document.getElementById('form_estimate').value
    };

    try {
        const response = await fetch('/api/request', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            statusEl.innerHTML = '<div class="flex items-center justify-center space-x-2"><i class="fa-solid fa-check-circle animate-bounce"></i><span>Message Sent Successfully!</span></div>';
            statusEl.className = 'text-center text-sm font-medium mt-4 p-3 rounded-xl bg-green-500/10 text-green-400 border border-green-500/20 transition-all duration-300 transform scale-105';
            statusEl.classList.remove('hidden');
            document.getElementById('contactForm').reset();
            calculateEstimate(); // reset estimator hidden field
        } else {
            const errData = await response.json();
            if (response.status === 422 && errData.detail) {
                const errMsg = Array.isArray(errData.detail) ? errData.detail.map(d => d.msg).join(', ') : errData.detail;
                throw new Error(`Validation Error: ${errMsg}`);
            }
            throw new Error(errData.detail || 'Server returned an error');
        }
    } catch (error) {
        console.error('Error submitting form:', error);
        let errorText = 'Something went wrong. Please try again or contact us directly.';
        if (error.message.includes('Validation Error')) {
            errorText = error.message;
        }
        statusEl.textContent = errorText;
        statusEl.className = 'text-center text-sm font-medium mt-4 p-3 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 transition-all duration-300 transform scale-105';
        statusEl.classList.remove('hidden');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
        submitBtn.classList.remove('opacity-75', 'cursor-not-allowed');
        
        // Hide status after 5 seconds
        setTimeout(() => {
            statusEl.classList.add('hidden');
        }, 5000);
    }
});
