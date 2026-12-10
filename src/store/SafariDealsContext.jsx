import React, { createContext, useContext, useMemo, useState } from 'react';
import mockData from '../../data/lodges.json';

const SafariDealsContext = createContext(null);

export const DEAL_TABS = [
  { label: "This month's deals", image: '/images/lodge_kruger.jpg' },
  { label: 'Ending soon', image: '/images/safari_hero.jpg' },
  { label: 'Following', image: '/images/story_madikwe.jpg' },
  { label: 'Saved', image: '/images/story_cape.jpg' }
];

export const REGIONS = [
  'All regions',
  'Greater Kruger',
  'Madikwe',
  'Pilanesberg',
  'Cape Town'
];

export const BUDGET_CHIPS = [
  { label: 'Any', min: '', max: '' },
  { label: 'Under R2 000', min: '', max: '2000' },
  { label: 'R2 000 to R5 000', min: '2000', max: '5000' },
  { label: 'R5 000+', min: '5000', max: '' }
];

export const HERO_CARDS = [
  {
    id: 'hero-cape',
    headline: 'Cape Town winter escapes',
    subtext: 'Coastal & winelands resident offers',
    cta: 'Explore Cape',
    image: '/images/story_cape.jpg',
    filter: { region: 'Cape Town' }
  },
  {
    id: 'hero-bushveld',
    headline: 'Last-minute bushveld',
    subtext: 'Deals ending in 2 days',
    cta: 'View deals',
    image: '/images/safari_hero.jpg',
    filter: { tab: 'Ending soon' }
  },
  {
    id: 'hero-family',
    headline: 'Family-friendly safaris',
    subtext: 'Malaria-free reserves & private decks',
    cta: 'Browse family',
    image: '/images/story_madikwe.jpg',
    filter: { category: 'Family friendly' }
  }
];

export const CATEGORIES = [
  'Big Five',
  'Family friendly',
  'Romantic',
  'Last minute',
  'Budget',
  'Luxury'
];

export function stripDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

export function formatSpacedInt(digits) {
  const clean = stripDigits(digits);
  if (!clean) return '';
  return clean.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function parseBudgetInt(digits) {
  const clean = stripDigits(digits);
  if (!clean) return null;
  return parseInt(clean, 10);
}

export function formatRand(amount) {
  return 'R' + Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export function formatDateRange(checkIn, checkOut) {
  const fmt = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d} ${months[m - 1]} ${y}`;
  };
  return `${fmt(checkIn)} – ${fmt(checkOut)}`;
}

export function SafariDealsProvider({ children }) {
  const [activeBottomTab, setActiveBottomTab] = useState('home');
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);
  const [accountSubScreen, setAccountSubScreen] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [headerSearchOpen, setHeaderSearchOpen] = useState(false);

  // S1 + S2
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDealTab, setActiveDealTab] = useState("This month's deals");

  // S4 Trip Folder
  const [tripExpanded, setTripExpanded] = useState(false);
  const [residency, setResidency] = useState('SA resident');
  const [selectedRegion, setSelectedRegion] = useState('All regions');
  const [guests, setGuests] = useState(2);
  const [checkIn, setCheckIn] = useState('2027-01-15');
  const [checkOut, setCheckOut] = useState('2027-01-18');
  const [budgetMinRaw, setBudgetMinRaw] = useState('');
  const [budgetMaxRaw, setBudgetMaxRaw] = useState('');

  // S5 Results state
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [dealsViewMode, setDealsViewMode] = useState('list');

  // S6 + S9 + S10 shared mutable state
  const [enquiries, setEnquiries] = useState(mockData.initialEnquiries);
  const [savedIds, setSavedIds] = useState(() =>
    mockData.lodges.filter((l) => l.isSaved).map((l) => l.id)
  );
  const [followingIds, setFollowingIds] = useState(() =>
    mockData.lodges.filter((l) => l.isFollowing).map((l) => l.id)
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState([
    'marula-ridge',
    'kalahari-drift'
  ]);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg) => {
    setToastMessage(msg);
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => setToastMessage(null), 2600);
  };

  const budgetMinNum = useMemo(() => parseBudgetInt(budgetMinRaw), [budgetMinRaw]);
  const budgetMaxNum = useMemo(() => parseBudgetInt(budgetMaxRaw), [budgetMaxRaw]);

  const isBudgetValid = useMemo(() => {
    if (budgetMinNum !== null && budgetMaxNum !== null) {
      return budgetMinNum <= budgetMaxNum;
    }
    return true;
  }, [budgetMinNum, budgetMaxNum]);

  const budgetSummaryLabel = useMemo(() => {
    if (budgetMinNum === null && budgetMaxNum === null) return null;
    if (budgetMinNum === null && budgetMaxNum !== null) {
      return `Under R${formatSpacedInt(String(budgetMaxNum))}`;
    }
    if (budgetMinNum !== null && budgetMaxNum === null) {
      return `R${formatSpacedInt(String(budgetMinNum))}+`;
    }
    return `R${formatSpacedInt(String(budgetMinNum))} to R${formatSpacedInt(String(budgetMaxNum))}`;
  }, [budgetMinNum, budgetMaxNum]);

  const updateCheckIn = (nextIn) => {
    setCheckIn(nextIn);
    if (nextIn && checkOut && checkOut < nextIn) {
      setCheckOut(nextIn);
    }
  };

  const updateCheckOut = (nextOut) => {
    if (nextOut && checkIn && nextOut < checkIn) {
      setCheckOut(checkIn);
    } else {
      setCheckOut(nextOut);
    }
  };

  const getRate = (lodge) => {
    if (residency === 'International') {
      return {
        price: lodge.intlPrice,
        original: lodge.intlOriginalPrice,
        saIdRequired: false
      };
    }
    return {
      price: lodge.saPrice,
      original: lodge.saOriginalPrice,
      saIdRequired: lodge.saIdRequired
    };
  };

  const filteredLodges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return mockData.lodges.filter((lodge) => {
      if (activeDealTab === 'Ending soon' && !lodge.isEndingSoon) return false;
      if (activeDealTab === 'Following' && !followingIds.includes(lodge.id)) return false;
      if (activeDealTab === 'Saved' && !savedIds.includes(lodge.id)) return false;

      if (q) {
        const hay = `${lodge.name} ${lodge.region}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (hasSearched) {
        if (selectedRegion !== 'All regions' && lodge.region !== selectedRegion) {
          return false;
        }
        const activePrice = residency === 'International' ? lodge.intlPrice : lodge.saPrice;
        if (isBudgetValid) {
          if (budgetMinNum !== null && activePrice < budgetMinNum) return false;
          if (budgetMaxNum !== null && activePrice > budgetMaxNum) return false;
        }
      }

      if (selectedCategory && !lodge.categories.includes(selectedCategory)) {
        return false;
      }

      return true;
    });
  }, [
    activeDealTab,
    followingIds,
    savedIds,
    searchQuery,
    hasSearched,
    selectedRegion,
    residency,
    isBudgetValid,
    budgetMinNum,
    budgetMaxNum,
    selectedCategory
  ]);

  const pendingEnquiriesCount = useMemo(
    () => enquiries.filter((e) => e.status === 'Pending').length,
    [enquiries]
  );

  const confirmedDatesMap = useMemo(() => {
    const map = {};
    enquiries
      .filter((e) => e.status === 'Confirmed')
      .forEach((enq) => {
        const start = new Date(`${enq.checkIn}T00:00:00`);
        const end = new Date(`${enq.checkOut}T00:00:00`);
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const iso = d.toISOString().slice(0, 10);
          map[iso] = enq.lodgeName;
        }
      });
    return map;
  }, [enquiries]);

  const scrollToSection = (id) => {
    window.requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const runTripSearch = () => {
    if (!isBudgetValid) return;
    setHasSearched(true);
    setSelectedCategory(null);
    setTripExpanded(false);
    scrollToSection('deals-section');
  };

  const applyHeroFilter = (filter) => {
    setActiveBottomTab('home');
    setSelectedCategory(filter.category || null);
    setActiveDealTab(filter.tab || "This month's deals");
    setSelectedRegion(filter.region || 'All regions');
    setHasSearched(true);
    setDealsViewMode('list');
    scrollToSection('deals-section');
  };

  const selectCategoryFromSearch = (category) => {
    setSelectedCategory(category);
    setHasSearched(true);
    setActiveDealTab("This month's deals");
    setActiveBottomTab('home');
    setDealsViewMode('list');
    window.setTimeout(() => scrollToSection('deals-section'), 60);
  };

  const resetSearchFilters = () => {
    setHasSearched(false);
    setSelectedCategory(null);
    setSelectedRegion('All regions');
    setBudgetMinRaw('');
    setBudgetMaxRaw('');
    setSearchQuery('');
    setActiveDealTab("This month's deals");
  };

  const signInMock = () => {
    setIsSignedIn(true);
    showToast('Signed in to The Lodge Edit');
  };

  const openAccountSection = (sectionKey = null) => {
    setDrawerOpen(false);
    setAccountSubScreen(sectionKey);
    setAccountSheetOpen(true);
  };

  const createEnquiry = (lodge) => {
    const activeRate = residency === 'International' ? lodge.intlPrice : lodge.saPrice;
    const newEnq = {
      id: `enq-${Date.now()}`,
      lodgeId: lodge.id,
      lodgeName: lodge.name,
      region: lodge.region,
      checkIn,
      checkOut,
      guests,
      status: 'Pending',
      thumbnail: lodge.thumbnail,
      subtotalSa: activeRate
    };
    setEnquiries((prev) => [newEnq, ...prev]);
    setRecentlyViewedIds((prev) => [lodge.id, ...prev.filter((id) => id !== lodge.id)]);
    showToast(`Pending enquiry added for ${lodge.name}`);
  };

  const confirmEnquiry = (enquiryId) => {
    setEnquiries((prev) =>
      prev.map((enq) =>
        enq.id === enquiryId ? { ...enq, status: 'Confirmed' } : enq
      )
    );
    const target = enquiries.find((e) => e.id === enquiryId);
    if (target) {
      showToast(`${target.lodgeName} confirmed on calendar`);
    }
  };

  const toggleSaved = (lodgeId) => {
    setSavedIds((prev) =>
      prev.includes(lodgeId) ? prev.filter((id) => id !== lodgeId) : [...prev, lodgeId]
    );
    setRecentlyViewedIds((prev) => [lodgeId, ...prev.filter((id) => id !== lodgeId)]);
  };

  const toggleFollowing = (lodgeId) => {
    setFollowingIds((prev) =>
      prev.includes(lodgeId) ? prev.filter((id) => id !== lodgeId) : [...prev, lodgeId]
    );
  };

  const recordRecentlyViewed = (lodgeId) => {
    setRecentlyViewedIds((prev) => [lodgeId, ...prev.filter((id) => id !== lodgeId)]);
  };

  const value = {
    allLodges: mockData.lodges,
    stories: mockData.stories,
    accountData: mockData.account,
    activeBottomTab,
    setActiveBottomTab,
    isSignedIn,
    signInMock,
    accountSheetOpen,
    setAccountSheetOpen,
    accountSubScreen,
    setAccountSubScreen,
    openAccountSection,
    drawerOpen,
    setDrawerOpen,
    headerSearchOpen,
    setHeaderSearchOpen,
    searchQuery,
    setSearchQuery,
    activeDealTab,
    setActiveDealTab,
    tripExpanded,
    setTripExpanded,
    residency,
    setResidency,
    selectedRegion,
    setSelectedRegion,
    guests,
    setGuests,
    checkIn,
    updateCheckIn,
    checkOut,
    updateCheckOut,
    budgetMinRaw,
    setBudgetMinRaw,
    budgetMaxRaw,
    setBudgetMaxRaw,
    budgetMinNum,
    budgetMaxNum,
    isBudgetValid,
    budgetSummaryLabel,
    hasSearched,
    selectedCategory,
    dealsViewMode,
    setDealsViewMode,
    filteredLodges,
    enquiries,
    pendingEnquiriesCount,
    confirmedDatesMap,
    savedIds,
    followingIds,
    recentlyViewedIds,
    toastMessage,
    getRate,
    runTripSearch,
    applyHeroFilter,
    selectCategoryFromSearch,
    resetSearchFilters,
    createEnquiry,
    confirmEnquiry,
    toggleSaved,
    toggleFollowing,
    recordRecentlyViewed,
    scrollToSection
  };

  return (
    <SafariDealsContext.Provider value={value}>
      {children}
    </SafariDealsContext.Provider>
  );
}

export function useSafariDeals() {
  const ctx = useContext(SafariDealsContext);
  if (!ctx) throw new Error('useSafariDeals must be used inside SafariDealsProvider');
  return ctx;
}
