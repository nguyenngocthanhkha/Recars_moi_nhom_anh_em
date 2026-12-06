import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Icon, Link, PageTitle } from '../../components/common/UI';
import { recarsPickupLocation } from '../../constants/location';

export default function MapPage() {
  const mapElement = useRef(null);
  const mapInstance = useRef(null);
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    if (!mapElement.current || mapInstance.current) return;

    const map = L.map(mapElement.current, {
      center: [recarsPickupLocation.lat, recarsPickupLocation.lng],
      zoom: 17,
      scrollWheelZoom: true,
    });
    mapInstance.current = map;

    const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    });
    tileLayer.on('tileerror', () => setTileError(true));
    tileLayer.addTo(map);

    const marker = L.marker([recarsPickupLocation.lat, recarsPickupLocation.lng], {
      icon: L.divIcon({
        className: 'recars-map-marker',
        html: '<span aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 13l2-6h14l2 6v6h-3v-3H6v3H3v-6Zm0 0h18M7 13h.01M17 13h.01"/></svg></span>',
        iconSize: [44, 44],
        iconAnchor: [22, 44],
        popupAnchor: [0, -40],
      }),
    }).addTo(map);
    marker.bindPopup(
      `<strong>${recarsPickupLocation.name}</strong><br>${recarsPickupLocation.address}`,
    );
    marker.openPopup();

    L.circle([recarsPickupLocation.lat, recarsPickupLocation.lng], {
      radius: 35,
      color: '#2563eb',
      fillColor: '#93c5fd',
      fillOpacity: 0.18,
      weight: 2,
    }).addTo(map);

    return () => {
      map.remove();
      mapInstance.current = null;
    };
  }, []);

  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${recarsPickupLocation.lat},${recarsPickupLocation.lng}`;

  return (
    <div className="container page map-page">
      <PageTitle
        eyebrow="ĐỊA ĐIỂM NHẬN TRẢ XE"
        title="Điểm ReCars tại Quy Nhơn"
        text="Khách hàng đến trực tiếp địa điểm mô phỏng để nhận và trả xe."
      />
      <div className="map-layout">
        <section className="map-panel" aria-label="Bản đồ vị trí ReCars">
          <div ref={mapElement} className="recars-map" />
          {tileError && (
            <p className="map-error" role="alert">
              Bản đồ nền tạm thời chưa tải được. Bạn vẫn có thể xem đường đi bằng nút bên dưới.
            </p>
          )}
        </section>
        <aside className="panel map-location">
          <span className="map-location-icon">
            <Icon name="pin" size={28} />
          </span>
          <h2>{recarsPickupLocation.name}</h2>
          <dl>
            <div>
              <dt>Địa chỉ</dt>
              <dd>{recarsPickupLocation.address}</dd>
            </div>
            <div>
              <dt>Hình thức</dt>
              <dd>{recarsPickupLocation.mode}</dd>
            </div>
            <div>
              <dt>Quy định</dt>
              <dd>{recarsPickupLocation.rule}</dd>
            </div>
          </dl>
          <a className="btn full" href={directionsUrl} target="_blank" rel="noreferrer">
            <Icon name="pin" size={18} />
            Xem đường đi
          </a>
          <Link to="/cars" className="btn outline full">
            Chọn xe để đặt
          </Link>
        </aside>
      </div>
    </div>
  );
}
