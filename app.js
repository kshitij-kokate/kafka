// Arealis Gateway - Real-time Data Streaming Application

// Mock transaction data
const mockTransactions = [
    {
        id: 1,
        line_id: "TXN-2025-001",
        beneficiary: "ACME CORP PRIVATE LIMITED",
        ifsc: "HDFC0000123",
        amount: 150000.00,
        policy_version: "v2.1",
        status: "PASS",
        decision_reason: "All validation checks passed",
        evidence_ref: "EVD-001-2025"
    },
    {
        id: 2,
        line_id: "TXN-2025-002", 
        beneficiary: "BRIGHT LABS TECHNOLOGIES",
        ifsc: "ICICI0001234",
        amount: 680000.00,
        policy_version: "v2.1",
        status: "HOLD",
        decision_reason: "Pending additional verification",
        evidence_ref: "EVD-002-2025"
    },
    {
        id: 3,
        line_id: "TXN-2025-003",
        beneficiary: "HORIZON DELTA SOLUTIONS",
        ifsc: "SBI0000567",
        amount: 720000.00,
        policy_version: "v2.0",
        status: "FAIL",
        decision_reason: "KYC documentation incomplete",
        evidence_ref: "EVD-003-2025"
    },
    {
        id: 4,
        line_id: "TXN-2025-004",
        beneficiary: "QUANTUM TECH ENTERPRISES",
        ifsc: "AXIS0002345",
        amount: 95000.00,
        policy_version: "v2.1",
        status: "PASS",
        decision_reason: "Standard processing completed",
        evidence_ref: "EVD-004-2025"
    },
    {
        id: 5,
        line_id: "TXN-2025-005",
        beneficiary: "NEXUS GLOBAL TRADING",
        ifsc: "KOTAK0003456",
        amount: 1250000.00,
        policy_version: "v2.1",
        status: "HOLD",
        decision_reason: "High value transaction review",
        evidence_ref: "EVD-005-2025"
    }
];

// Application state
let currentStep = 0;
const totalSteps = 5;
const stepDuration = 2500; // 2.5 seconds per step

// DOM elements
const connectionPage = document.getElementById('connection-page');
const loadingPage = document.getElementById('loading-page');
const resultsPage = document.getElementById('results-page');
const connectBtn = document.getElementById('connect-btn');
const ingestionStatus = document.getElementById('ingestion-status');
const finalStatus = document.getElementById('final-status');
const transactionDataBody = document.getElementById('transaction-data');

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    // Add event listener to connect button
    connectBtn.addEventListener('click', startDataStreaming);
    
    // Initialize with connection page
    showPage('connection');
});

// Show specified page
function showPage(pageName) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show specified page
    switch(pageName) {
        case 'connection':
            connectionPage.classList.add('active');
            break;
        case 'loading':
            loadingPage.classList.add('active');
            break;
        case 'results':
            resultsPage.classList.add('active');
            break;
    }
}

// Start the data streaming process
function startDataStreaming() {
    showPage('loading');
    currentStep = 0;
    
    // Reset all steps
    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active', 'completed');
    });
    
    // Start the loading process
    processNextStep();
}

// Process each step sequentially
function processNextStep() {
    if (currentStep < totalSteps) {
        currentStep++;
        
        // Mark previous steps as completed
        for (let i = 1; i < currentStep; i++) {
            const step = document.getElementById(`step-${i}`);
            if (step) {
                step.classList.remove('active');
                step.classList.add('completed');
            }
        }
        
        // Mark current step as active
        const currentStepElement = document.getElementById(`step-${currentStep}`);
        if (currentStepElement) {
            currentStepElement.classList.add('active');
        }
        
        // Continue to next step after delay
        setTimeout(() => {
            processNextStep();
        }, stepDuration);
        
    } else {
        // All steps completed
        completeIngestion();
    }
}

// Complete the ingestion process
function completeIngestion() {
    // Mark final step as completed
    const finalStep = document.getElementById(`step-${totalSteps}`);
    if (finalStep) {
        finalStep.classList.remove('active');
        finalStep.classList.add('completed');
    }
    
    // Update status to completed
    ingestionStatus.textContent = 'Ingestion completed';
    ingestionStatus.style.color = '#10b981';
    
    // Wait a moment then show results
    setTimeout(() => {
        showResults();
    }, 1000);
}

// Show the results page with transaction data
function showResults() {
    showPage('results');
    populateTransactionTable();
}

// Populate the transaction table with mock data
function populateTransactionTable() {
    transactionDataBody.innerHTML = '';
    
    mockTransactions.forEach((transaction, index) => {
        const row = document.createElement('tr');
        row.classList.add('fade-in-row');
        row.style.animationDelay = `${index * 0.1}s`;
        
        row.innerHTML = `
            <td>${transaction.id}</td>
            <td><strong>${transaction.line_id}</strong></td>
            <td>${transaction.beneficiary}</td>
            <td><code>${transaction.ifsc}</code></td>
            <td class="amount">₹${formatAmount(transaction.amount)}</td>
            <td><span class="version-badge">${transaction.policy_version}</span></td>
            <td><span class="status-badge status-${transaction.status.toLowerCase()}">${transaction.status}</span></td>
            <td class="decision-reason">${transaction.decision_reason}</td>
            <td><code>${transaction.evidence_ref}</code></td>
        `;
        
        transactionDataBody.appendChild(row);
    });
}

// Format amount with proper currency formatting
function formatAmount(amount) {
    return new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

// Utility functions for enhanced UX
function addLoadingInteraction() {
    // Add subtle interactions during loading
    const spinner = document.querySelector('.spinner');
    if (spinner) {
        spinner.addEventListener('animationiteration', () => {
            // Add a subtle pulse effect every rotation
            spinner.style.transform = 'scale(1.05)';
            setTimeout(() => {
                spinner.style.transform = 'scale(1)';
            }, 100);
        });
    }
}

// Add progress tracking
function updateProgressIndicator() {
    const progressPercentage = (currentStep / totalSteps) * 100;
    
    // Create or update progress bar if needed
    let progressBar = document.querySelector('.progress-bar');
    if (!progressBar) {
        progressBar = document.createElement('div');
        progressBar.className = 'progress-bar';
        progressBar.innerHTML = `
            <div class="progress-fill" style="width: 0%"></div>
        `;
        
        const loadingContent = document.querySelector('.loading-content');
        if (loadingContent) {
            loadingContent.insertBefore(progressBar, document.querySelector('.progress-steps'));
        }
    }
    
    const progressFill = progressBar.querySelector('.progress-fill');
    if (progressFill) {
        progressFill.style.width = `${progressPercentage}%`;
    }
}

// Add real-time simulation effects
function simulateRealTimeUpdates() {
    // Add blinking effect to live indicator
    const liveIndicator = document.querySelector('.live-indicator');
    if (liveIndicator) {
        setInterval(() => {
            liveIndicator.style.opacity = liveIndicator.style.opacity === '0.5' ? '1' : '0.5';
        }, 1000);
    }
    
    // Add subtle animations to the data rows
    const rows = document.querySelectorAll('.data-table tbody tr');
    rows.forEach((row, index) => {
        setTimeout(() => {
            row.classList.add('highlight');
            setTimeout(() => {
                row.classList.remove('highlight');
            }, 2000);
        }, index * 500);
    });
}

// Enhanced error handling (for future use)
function handleConnectionError(error) {
    console.error('Connection error:', error);
    
    // Show error state
    const errorMessage = document.createElement('div');
    errorMessage.className = 'error-message';
    errorMessage.innerHTML = `
        <div class="error-content">
            <h3>Connection Failed</h3>
            <p>Unable to connect to the data stream. Please try again.</p>
            <button onclick="location.reload()" class="retry-button">Retry Connection</button>
        </div>
    `;
    
    document.body.appendChild(errorMessage);
}

// Add keyboard shortcuts for better UX
document.addEventListener('keydown', function(event) {
    // Space or Enter to connect (when on connection page)
    if ((event.code === 'Space' || event.code === 'Enter') && connectionPage.classList.contains('active')) {
        event.preventDefault();
        startDataStreaming();
    }
    
    // Escape to go back to connection (when on results page)
    if (event.code === 'Escape' && resultsPage.classList.contains('active')) {
        event.preventDefault();
        showPage('connection');
    }
});

// Add smooth transitions and enhanced animations
function enhanceAnimations() {
    // Add staggered animations to table rows
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
            }
        });
    });
    
    // Observe all animatable elements
    document.querySelectorAll('.fade-in-row').forEach((el) => {
        observer.observe(el);
    });
}

// Initialize enhanced features when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    addLoadingInteraction();
    enhanceAnimations();
    
    // Add subtle hover effects to cards
    document.querySelectorAll('.connection-card, .loading-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
            this.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.4)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.3)';
        });
    });
});

// Add periodic status updates (simulating real-time nature)
let statusUpdateInterval;

function startStatusUpdates() {
    statusUpdateInterval = setInterval(() => {
        // Update timestamp or add subtle visual updates
        const timestamp = new Date().toLocaleTimeString('en-IN');
        const recordCount = document.querySelector('.record-count');
        if (recordCount) {
            recordCount.setAttribute('title', `Last updated: ${timestamp}`);
        }
    }, 30000); // Update every 30 seconds
}

function stopStatusUpdates() {
    if (statusUpdateInterval) {
        clearInterval(statusUpdateInterval);
    }
}

// Cleanup function
window.addEventListener('beforeunload', function() {
    stopStatusUpdates();
});