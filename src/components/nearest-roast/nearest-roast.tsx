import { useState } from "react";
import { type Coordinates, haversineDistanceKm } from "../../lib/haversineDistance";
import "./nearest-roast.css";

export type NearestRoastPost = {
  slug: string;
  title: string;
  lat: number;
  lng: number;
  rating: number;
};

type Result = NearestRoastPost & { distanceKm: number };

type Status = "idle" | "loading" | "success" | "error";

const MAX_RESULTS = 5;

const GEOLOCATION_UNSUPPORTED_MESSAGE = "Your browser doesn't support location, so we can't find your nearest roast.";

function errorMessageFor(error: GeolocationPositionError): string {
  if (error.code === error.PERMISSION_DENIED) {
    return "Allow location access to find your nearest roast.";
  }
  return "We couldn't get your location. Please try again.";
}

function nearestPosts(posts: NearestRoastPost[], from: Coordinates): Result[] {
  return posts
    .map((post) => ({ ...post, distanceKm: haversineDistanceKm(from, { lat: post.lat, lng: post.lng }) }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, MAX_RESULTS);
}

type Props = {
  posts: NearestRoastPost[];
};

export default function NearestRoast({ posts }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [results, setResults] = useState<Result[]>([]);

  function findNearestRoast(): void {
    if (!navigator.geolocation) {
      setStatus("error");
      setErrorMessage(GEOLOCATION_UNSUPPORTED_MESSAGE);
      return;
    }

    setStatus("loading");
    setErrorMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const from: Coordinates = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setResults(nearestPosts(posts, from));
        setStatus("success");
      },
      (error) => {
        setStatus("error");
        setErrorMessage(errorMessageFor(error));
      }
    );
  }

  return (
    <div className="nearest-roast">
      <button type="button" className="nearest-roast__btn" onClick={findNearestRoast} disabled={status === "loading"}>
        {status === "loading" ? "Finding your nearest roast…" : "Find my nearest roast"}
      </button>
      {status === "error" && errorMessage && (
        <p className="nearest-roast__error" role="alert">
          {errorMessage}
        </p>
      )}
      {status === "success" && (
        <ul className="nearest-roast__results" aria-label="Nearest roasts">
          {results.map((result) => (
            <li className="nearest-roast__result" key={result.slug}>
              <a href={`/${result.slug}`}>{result.title}</a> —{" "}
              <span className="nearest-roast__distance">{result.distanceKm.toFixed(1)} km away</span>, rated {result.rating.toFixed(1)}/10
            </li>
          ))}
          {results.length === 0 && <li className="nearest-roast__result">No nearby roasts found.</li>}
        </ul>
      )}
    </div>
  );
}
