import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import "./searchField.css";

const SearchField = ({ query, setQuery, onSubmit }) => {
  return (
    <form className="search-field-form" onSubmit={onSubmit}>
      <div className="search-input-wrap">
        <FontAwesomeIcon icon={faMagnifyingGlass} className="search-input-icon" />
        <input
          type="text"
          placeholder="Search turfs by name, city, or address..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
        />
      </div>
      <button type="submit" className="btn btn-primary">
        Search
      </button>
    </form>
  );
};

export default SearchField;
