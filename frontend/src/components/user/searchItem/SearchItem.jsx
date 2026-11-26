import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLocationDot, faClock, faStar } from "@fortawesome/free-solid-svg-icons";
import {
  FALLBACK_TURF_IMAGE,
  formatCurrency,
  formatTime12h,
} from "../../../utils/format";
import "./searchItem.css";

const SearchItem = ({ item }) => {
  return (
    <article className="search-item card">
      <Link to={`/turfs/${item.id}`} className="si-img-link">
        <img
          src={item.images?.[0] || FALLBACK_TURF_IMAGE}
          alt={item.name}
          className="si-img"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_TURF_IMAGE;
          }}
        />
      </Link>

      <div className="si-body">
        <div className="si-header">
          <div>
            <Link to={`/turfs/${item.id}`} className="si-title">
              {item.name}
            </Link>
            <p className="si-location">
              <FontAwesomeIcon icon={faLocationDot} />{" "}
              {item.address ? `${item.address}, ${item.city}` : item.city}
            </p>
          </div>

          <div className="si-rating">
            <FontAwesomeIcon icon={faStar} />
            <span>{item.rating ? Number(item.rating).toFixed(1) : "New"}</span>
          </div>
        </div>

        <p className="si-desc">
          {item.description ||
            "Well-maintained artificial turf pitch with floodlights and changing facilities."}
        </p>

        <div className="si-meta-row">
          <span className="si-hours">
            <FontAwesomeIcon icon={faClock} />{" "}
            {formatTime12h(item.open_time)} – {formatTime12h(item.close_time)}
          </span>
          <span className="badge badge-confirmed">Instant Booking</span>
        </div>
      </div>

      <div className="si-aside">
        <div className="si-price-block">
          <span className="si-price">{formatCurrency(item.hourly_rate)}</span>
          <span className="si-price-unit">per hour</span>
        </div>

        <Link to={`/turfs/${item.id}`} className="btn btn-primary si-cta">
          Check Slots
        </Link>
      </div>
    </article>
  );
};

export default SearchItem;
