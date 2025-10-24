/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useGoogleMaps } from "@/providers/GoogleMapsProvider";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export interface PlaceResult {
  placeId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
}

interface PlaceAutocompleteProps {
  onPlaceSelect?: (place: PlaceResult) => void;
  placeholder?: string;
  className?: string;
  value?: string;
  onChange?: (value: string) => void;
}

export interface PlaceAutocompleteRef {
  focus: () => void;
  clear: () => void;
}

export const PlaceAutocomplete = forwardRef<
  PlaceAutocompleteRef,
  PlaceAutocompleteProps
>(
  (
    {
      onPlaceSelect,
      placeholder = "Search for a location...",
      className = "",
      value,
      onChange,
    },
    ref
  ) => {
    const { isLoaded, google, error } = useGoogleMaps();
    const inputRef = useRef<HTMLInputElement>(null);
    const autocompleteRef = useRef<any>(null);
    const [inputValue, setInputValue] = useState(value || "");

    useEffect(() => {
      if (value !== undefined) {
        setInputValue(value);
      }
    }, [value]);

    useEffect(() => {
      if (!isLoaded || !google || !inputRef.current) return;

      // Initialize Places Autocomplete
      const autocomplete = new google.maps.places.Autocomplete(
        inputRef.current,
        {
          fields: ["place_id", "name", "formatted_address", "geometry"],
          types: ["establishment", "geocode"],
        }
      );

      autocompleteRef.current = autocomplete;

      // Add place changed listener
      autocomplete.addListener("place_changed", () => {
        const place = autocomplete.getPlace();

        if (!place.geometry || !place.geometry.location) {
          console.warn("No geometry found for selected place");
          return;
        }

        const placeResult: PlaceResult = {
          placeId: place.place_id || "",
          name: place.name || "",
          address: place.formatted_address || "",
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng(),
        };

        setInputValue(place.name || place.formatted_address || "");
        onChange?.(place.name || place.formatted_address || "");
        onPlaceSelect?.(placeResult);
      });

      return () => {
        if (autocompleteRef.current) {
          google.maps.event.clearInstanceListeners(autocompleteRef.current);
        }
      };
    }, [isLoaded, google, onPlaceSelect, onChange]);

    useImperativeHandle(ref, () => ({
      focus: () => {
        inputRef.current?.focus();
      },
      clear: () => {
        setInputValue("");
        onChange?.("");
        if (inputRef.current) {
          inputRef.current.value = "";
        }
      },
    }));

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      setInputValue(newValue);
      onChange?.(newValue);
    };

    if (error) {
      return (
        <div className={`relative ${className}`}>
          <input
            type="text"
            value={inputValue}
            onChange={handleInputChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder={placeholder}
            title="Google Maps autocomplete unavailable - you can still enter address manually"
          />
          <div
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-yellow-500"
            title="Autocomplete unavailable"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
        </div>
      );
    }

    if (!isLoaded) {
      return (
        <div className={`relative ${className}`}>
          <input
            type="text"
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50"
            placeholder="Loading..."
            disabled
          />
        </div>
      );
    }

    return (
      <div className={`relative ${className}`}>
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder={placeholder}
        />
        {inputValue && (
          <button
            type="button"
            onClick={() => {
              setInputValue("");
              onChange?.("");
              inputRef.current?.focus();
            }}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>
    );
  }
);

PlaceAutocomplete.displayName = "PlaceAutocomplete";
