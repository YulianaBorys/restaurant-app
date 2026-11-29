import AppButton from "../ui/AppButton.jsx";
import {useState} from 'react';

const ALLERGEN_LABELS = {
  'глютен': 'глютену',
  'молочні продукти': 'молочних продуктів',
  'яйця': 'яєць',
  'морепродукти': 'морепродуктів',
  'горіхи': 'горіхів',
  'соя': 'сої',
  'риба': 'риби',
};

export default function DishFilters({
  query = '',
  onQueryChange,
  availableOnly = false,
  onAvailableOnlyChange,
  allergens = [],
  excludedAllergens = [],
  onExcludedAllergensChange,
  onReset,
}) {
  const [allergensOpen, setAllergensOpen] = useState(false);

  return (
    <div className="catalog-filters">
      <label className="checkbox-field" htmlFor="menu-search">
        <input
          className="menu-search-input"
          id="menu-search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Введіть назву страви..."
        />
      </label>
      
      <label className="checkbox-field">
        <input
          type="checkbox"
          checked={availableOnly}
          onChange={(event) => onAvailableOnlyChange(event.target.checked)}
        />
        Доступні для доставки страви
      </label>
      {allergens.length > 0 && (
        <div className="allergens-filter">
          <AppButton
            className="allergens-button"
            type="button"
            variant="secondary"
            aria-expanded={allergensOpen}
            aria-controls="menu-allergens"
            onClick={() => setAllergensOpen((open) => !open)}
          >
            {allergensOpen ? 'Сховати алергени' : `Показати алергени (${allergens.length})`}
          </AppButton>
          {allergensOpen && (
            <fieldset id="menu-allergens" className="allergens-fieldset">
              <legend>Показувати страви:</legend>
              <div className="allergens-grid">
                {allergens.map((allergen) => (
                  <label key={allergen} className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={excludedAllergens.includes(allergen)}
                      onChange={() => onExcludedAllergensChange(allergen)}
                    />
                    {`Без ${ALLERGEN_LABELS[allergen] ?? allergen}`}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
        </div>
      )}

      <AppButton className="reset-filters-button" type="button" variant="secondary" onClick={onReset}>
        Скинути фільтри
      </AppButton>
    </div>
  );
}