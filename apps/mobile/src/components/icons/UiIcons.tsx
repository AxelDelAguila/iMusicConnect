import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/theme/colors';

// Iconos de interfaz exportados de Figma (24×24 salvo el pin).
interface IconProps {
  color?: string;
  size?: number;
}

const stroke = { strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

// «Iconos» (cerrar) de las ventanas emergentes
export function CloseIcon({ color = colors.ink, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M19.2 5.4L4.8 19.8M4.8 5.4L19.2 19.8" stroke={color} {...stroke} />
    </Svg>
  );
}

// «volver ubicación» del mapa
export function LocateIcon({ color = colors.ink, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M2 12H5" stroke={color} {...stroke} />
      <Path d="M19 12H22" stroke={color} {...stroke} />
      <Path d="M12 2V5" stroke={color} {...stroke} />
      <Path d="M12 19V22" stroke={color} {...stroke} />
      <Path
        d="M19 12C19 15.866 15.866 19 12 19C8.13401 19 5 15.866 5 12C5 8.13401 8.13401 5 12 5C15.866 5 19 8.13401 19 12Z"
        stroke={color}
        {...stroke}
      />
    </Svg>
  );
}

// Lupa del buscador. En Figma es un componente de librería («Search») sin trazado exportable:
// se dibuja con el mismo grosor de línea que el resto de iconos.
export function SearchIcon({ color = colors.ink, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={11} cy={11} r={7} stroke={color} {...stroke} />
      <Path d="M21 21L16 16" stroke={color} {...stroke} />
    </Svg>
  );
}

// Pin de concierto del mapa (40×50): gota negra con una entrada blanca
export function TicketPin() {
  return (
    <Svg width={40} height={50} viewBox="0 0 40 50" fill="none">
      <Path
        d="M21.5025 49.4981C26.1525 45.4831 40 32.4829 40 20.0002C40 14.6959 37.8929 9.60871 34.1421 5.85794C30.3914 2.10716 25.3043 0 20 0C14.6957 0 9.60859 2.10716 5.85786 5.85794C2.10714 9.60871 0 14.6959 0 20.0002C0 32.4829 13.8475 45.4831 18.4975 49.4981C18.9307 49.8239 19.458 50 20 50C20.542 50 21.0693 49.8239 21.5025 49.4981Z"
        fill={colors.ink}
      />
      <Path
        d="M10 17C10.7956 17 11.5587 17.3161 12.1213 17.8787C12.6839 18.4413 13 19.2044 13 20C13 20.7956 12.6839 21.5587 12.1213 22.1213C11.5587 22.6839 10.7956 23 10 23V25C10 25.5304 10.2107 26.0391 10.5858 26.4142C10.9609 26.7893 11.4696 27 12 27H28C28.5304 27 29.0391 26.7893 29.4142 26.4142C29.7893 26.0391 30 25.5304 30 25V23C29.2044 23 28.4413 22.6839 27.8787 22.1213C27.3161 21.5587 27 20.7956 27 20C27 19.2044 27.3161 18.4413 27.8787 17.8787C28.4413 17.3161 29.2044 17 30 17V15C30 14.4696 29.7893 13.9609 29.4142 13.5858C29.0391 13.2107 28.5304 13 28 13H12C11.4696 13 10.9609 13.2107 10.5858 13.5858C10.2107 13.9609 10 14.4696 10 15V17Z"
        stroke={colors.white}
        {...stroke}
      />
      <Path d="M21 13V15" stroke={colors.white} {...stroke} />
      <Path d="M21 25V27" stroke={colors.white} {...stroke} />
      <Path d="M21 19V21" stroke={colors.white} {...stroke} />
    </Svg>
  );
}

// Entrada (22×16, con margen para el trazo): la misma del pin del mapa, para el botón «Ver evento» de una publicación
export function TicketIcon({ color = colors.ink, size = 22 }: IconProps) {
  return (
    <Svg width={size} height={(size * 16) / 22} viewBox="9 12 22 16" fill="none">
      <Path
        d="M10 17C10.7956 17 11.5587 17.3161 12.1213 17.8787C12.6839 18.4413 13 19.2044 13 20C13 20.7956 12.6839 21.5587 12.1213 22.1213C11.5587 22.6839 10.7956 23 10 23V25C10 25.5304 10.2107 26.0391 10.5858 26.4142C10.9609 26.7893 11.4696 27 12 27H28C28.5304 27 29.0391 26.7893 29.4142 26.4142C29.7893 26.0391 30 25.5304 30 25V23C29.2044 23 28.4413 22.6839 27.8787 22.1213C27.3161 21.5587 27 20.7956 27 20C27 19.2044 27.3161 18.4413 27.8787 17.8787C28.4413 17.3161 29.2044 17 30 17V15C30 14.4696 29.7893 13.9609 29.4142 13.5858C29.0391 13.2107 28.5304 13 28 13H12C11.4696 13 10.9609 13.2107 10.5858 13.5858C10.2107 13.9609 10 14.4696 10 15V17Z"
        stroke={color}
        {...stroke}
      />
      <Path d="M21 13V15" stroke={color} {...stroke} />
      <Path d="M21 25V27" stroke={color} {...stroke} />
      <Path d="M21 19V21" stroke={color} {...stroke} />
    </Svg>
  );
}

// «atras» (20×20) del botón de volver
export function BackIcon({ color = colors.ink, size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Path d="M13 17L6 10L13 3" stroke={color} {...stroke} />
    </Svg>
  );
}

// Enlace externo (16×16) del botón «Saber más»
export function ExternalLinkIcon({ color = colors.white, size = 16 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <Path
        d="M15 10.3333V13.4444C15 13.857 14.8361 14.2527 14.5444 14.5444C14.2527 14.8361 13.857 15 13.4444 15H2.55556C2.143 15 1.74733 14.8361 1.45561 14.5444C1.16389 14.2527 1 13.857 1 13.4444V2.55556C1 2.143 1.16389 1.74733 1.45561 1.45561C1.74733 1.16389 2.143 1 2.55556 1H5.66667"
        stroke={color}
        {...stroke}
      />
      <Path d="M15 1L9 7" stroke={color} {...stroke} />
      <Path d="M11 1H15V5" stroke={color} {...stroke} />
    </Svg>
  );
}

// Estrella rellena pequeña (13×14) junto a la nota media del artista
export function StarSmallIcon({ color = colors.ink }: IconProps) {
  return (
    <Svg width={13} height={14} viewBox="0 0 13 14" fill="none">
      <Path
        d="M6.23927 2.15462C6.26337 2.1082 6.3006 2.06912 6.34676 2.0418C6.39291 2.01448 6.44616 2 6.50049 2C6.55482 2 6.60807 2.01448 6.65423 2.0418C6.70039 2.06912 6.73762 2.1082 6.76172 2.15462L8.03211 4.60795C8.1158 4.76942 8.23933 4.90912 8.39212 5.01506C8.5449 5.121 8.72236 5.19001 8.90928 5.21617L11.7503 5.61256C11.8042 5.61999 11.8547 5.64164 11.8963 5.67506C11.9379 5.70847 11.9689 5.75232 11.9857 5.80163C12.0025 5.85095 12.0045 5.90377 11.9915 5.95412C11.9785 6.00447 11.951 6.05034 11.912 6.08655L9.85739 7.99405C9.72189 8.11994 9.62051 8.27534 9.56198 8.44687C9.50344 8.61841 9.48951 8.80093 9.52137 8.97874L10.0064 11.6738C10.0159 11.7251 10.0101 11.7779 9.98965 11.8262C9.96919 11.8745 9.9349 11.9163 9.89069 11.9469C9.84648 11.9776 9.79414 11.9957 9.73963 11.9993C9.68512 12.0029 9.63065 11.9919 9.58242 11.9674L7.04275 10.6943C6.8754 10.6106 6.68923 10.5668 6.50022 10.5668C6.31121 10.5668 6.12503 10.6106 5.95769 10.6943L3.41857 11.9674C3.37036 11.9917 3.31595 12.0027 3.26153 11.999C3.20712 11.9953 3.15488 11.9771 3.11076 11.9465C3.06664 11.9159 3.03241 11.8742 3.01197 11.8259C2.99152 11.7777 2.98568 11.725 2.99511 11.6738L3.47962 8.97926C3.51162 8.80137 3.49776 8.61873 3.43922 8.44709C3.38068 8.27545 3.27922 8.11997 3.1436 7.99405L1.08898 6.08707C1.04971 6.05091 1.02188 6.00496 1.00867 5.95446C0.995453 5.90395 0.99738 5.85093 1.01423 5.80141C1.03108 5.7519 1.06218 5.7079 1.10398 5.67442C1.14578 5.64094 1.19661 5.61932 1.25067 5.61203L4.09116 5.21617C4.27829 5.19021 4.45599 5.12129 4.60899 5.01534C4.76198 4.90939 4.88568 4.76958 4.96943 4.60795L6.23927 2.15462Z"
        fill={color}
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// Estrella (16×16) de las valoraciones: dorada si está marcada, solo contorno si no
export function RatingStar({ filled, size = 16 }: { filled: boolean; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <Path
        d="M7.68333 1.53C7.71255 1.47097 7.75768 1.42129 7.81363 1.38655C7.86959 1.35181 7.93414 1.3334 8 1.3334C8.06586 1.3334 8.13041 1.35181 8.18636 1.38655C8.24232 1.42129 8.28745 1.47097 8.31667 1.53L9.85667 4.64933C9.95812 4.85464 10.1079 5.03227 10.2931 5.16697C10.4783 5.30167 10.6934 5.38941 10.92 5.42267L14.364 5.92667C14.4293 5.93612 14.4906 5.96365 14.541 6.00613C14.5914 6.04862 14.629 6.10437 14.6493 6.16707C14.6697 6.22978 14.6722 6.29694 14.6564 6.36096C14.6406 6.42498 14.6072 6.4833 14.56 6.52933L12.0693 8.95467C11.9051 9.11473 11.7822 9.31232 11.7112 9.53042C11.6403 9.74852 11.6234 9.98059 11.662 10.2067L12.25 13.6333C12.2615 13.6986 12.2545 13.7657 12.2297 13.8271C12.2049 13.8885 12.1633 13.9417 12.1097 13.9807C12.0561 14.0196 11.9927 14.0427 11.9266 14.0473C11.8605 14.0519 11.7945 14.0378 11.736 14.0067L8.65733 12.388C8.45448 12.2815 8.22879 12.2258 7.99967 12.2258C7.77055 12.2258 7.54485 12.2815 7.342 12.388L4.264 14.0067C4.20555 14.0376 4.1396 14.0515 4.07363 14.0468C4.00767 14.0421 3.94435 14.019 3.89086 13.9801C3.83738 13.9412 3.79589 13.8881 3.7711 13.8268C3.74632 13.7655 3.73924 13.6985 3.75067 13.6333L4.338 10.2073C4.3768 9.98115 4.35999 9.74893 4.28903 9.5307C4.21806 9.31246 4.09507 9.11477 3.93067 8.95467L1.44 6.53C1.3924 6.48402 1.35866 6.4256 1.34264 6.36138C1.32662 6.29717 1.32896 6.22975 1.34939 6.16679C1.36981 6.10384 1.40751 6.04789 1.45818 6.00532C1.50886 5.96275 1.57047 5.93527 1.636 5.926L5.07933 5.42267C5.30617 5.38967 5.52159 5.30204 5.70706 5.16732C5.89252 5.03261 6.04247 4.85485 6.144 4.64933L7.68333 1.53Z"
        fill={filled ? colors.gold : 'none'}
        stroke={filled ? colors.goldStroke : colors.ink}
        strokeOpacity={filled ? 1 : 0.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// Iconos del «selector iconos» del perfil: publicaciones, audio y reseñas
export function GridIcon({ color = colors.ink, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 3H9C9.55228 3 10 3.44772 10 4V9C10 9.55228 9.55228 10 9 10H4C3.44772 10 3 9.55228 3 9V4C3 3.44772 3.44772 3 4 3Z" stroke={color} {...stroke} />
      <Path d="M15 3H20C20.5523 3 21 3.44772 21 4V9C21 9.55228 20.5523 10 20 10H15C14.4477 10 14 9.55228 14 9V4C14 3.44772 14.4477 3 15 3Z" stroke={color} {...stroke} />
      <Path d="M15 14H20C20.5523 14 21 14.4477 21 15V20C21 20.5523 20.5523 21 20 21H15C14.4477 21 14 20.5523 14 20V15C14 14.4477 14.4477 14 15 14Z" stroke={color} {...stroke} />
      <Path d="M4 14H9C9.55228 14 10 14.4477 10 15V20C10 20.5523 9.55228 21 9 21H4C3.44772 21 3 20.5523 3 20V15C3 14.4477 3.44772 14 4 14Z" stroke={color} {...stroke} />
    </Svg>
  );
}

export function AudioWaveIcon({ color = colors.ink, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M2 10V13" stroke={color} {...stroke} />
      <Path d="M6 6V17" stroke={color} {...stroke} />
      <Path d="M10 3V21" stroke={color} {...stroke} />
      <Path d="M14 8V15" stroke={color} {...stroke} />
      <Path d="M18 5V18" stroke={color} {...stroke} />
      <Path d="M22 10V13" stroke={color} {...stroke} />
    </Svg>
  );
}

export function StarIcon({ color = colors.ink, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M11.525 2.295C11.5688 2.20646 11.6365 2.13193 11.7205 2.07983C11.8044 2.02772 11.9012 2.00011 12 2.00011C12.0988 2.00011 12.1956 2.02772 12.2795 2.07983C12.3635 2.13193 12.4312 2.20646 12.475 2.295L14.785 6.974C14.9372 7.28197 15.1618 7.54841 15.4396 7.75045C15.7174 7.9525 16.0401 8.08411 16.38 8.134L21.546 8.89C21.6439 8.90418 21.7358 8.94547 21.8115 9.0092C21.8871 9.07293 21.9434 9.15655 21.974 9.25061C22.0046 9.34466 22.0083 9.44541 21.9846 9.54144C21.9609 9.63747 21.9108 9.72495 21.84 9.794L18.104 13.432C17.8576 13.6721 17.6733 13.9685 17.5668 14.2956C17.4604 14.6228 17.4351 14.9709 17.493 15.31L18.375 20.45C18.3923 20.5478 18.3817 20.6486 18.3445 20.7407C18.3073 20.8328 18.2449 20.9126 18.1645 20.971C18.0842 21.0294 17.989 21.064 17.8899 21.0709C17.7908 21.0778 17.6917 21.0567 17.604 21.01L12.986 18.582C12.6817 18.4222 12.3432 18.3388 11.9995 18.3388C11.6558 18.3388 11.3173 18.4222 11.013 18.582L6.396 21.01C6.30833 21.0564 6.2094 21.0773 6.11045 21.0703C6.01151 21.0632 5.91652 21.0286 5.8363 20.9702C5.75607 20.9119 5.69383 20.8322 5.65666 20.7402C5.61948 20.6483 5.60886 20.5477 5.626 20.45L6.507 15.311C6.5652 14.9717 6.53998 14.6234 6.43354 14.296C6.32709 13.9687 6.14261 13.6722 5.896 13.432L2.16 9.795C2.08859 9.72603 2.03799 9.6384 2.01396 9.54207C1.98993 9.44575 1.99344 9.34462 2.02408 9.25019C2.05472 9.15576 2.11127 9.07184 2.18728 9.00798C2.26329 8.94412 2.3557 8.9029 2.454 8.889L7.619 8.134C7.95926 8.0845 8.28239 7.95306 8.56058 7.75099C8.83878 7.54892 9.0637 7.28227 9.216 6.974L11.525 2.295Z"
        stroke={color}
        {...stroke}
      />
    </Svg>
  );
}

// Interruptores de opciones (pestaña «Opciones» del perfil propio)
export function SlidersIcon({ color = colors.ink, size = 24 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 7H10M18 7H21" stroke={color} {...stroke} />
      <Path d="M3 12H5M13 12H21" stroke={color} {...stroke} />
      <Path d="M3 17H12M20 17H21" stroke={color} {...stroke} />
      <Circle cx={14} cy={7} r={2.25} stroke={color} {...stroke} />
      <Circle cx={9} cy={12} r={2.25} stroke={color} {...stroke} />
      <Circle cx={16} cy={17} r={2.25} stroke={color} {...stroke} />
    </Svg>
  );
}

// Papelera: borrar una publicación o un fragmento propio
export function TrashIcon({ color = colors.ink, size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 7H20" stroke={color} {...stroke} />
      <Path d="M10 11V17M14 11V17" stroke={color} {...stroke} />
      <Path d="M6 7L7 19C7 20.1046 7.89543 21 9 21H15C16.1046 21 17 20.1046 17 19L18 7" stroke={color} {...stroke} />
      <Path d="M9 7V4C9 3.44772 9.44772 3 10 3H14C14.5523 3 15 3.44772 15 4V7" stroke={color} {...stroke} />
    </Svg>
  );
}

// Lápiz: editar el perfil propio
// Engranaje (24×24) del botón de ajustes del perfil propio (trazado del icono «settings» de Tabler, MIT)
export function GearIcon({ color = colors.ink, size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z"
        stroke={color}
        {...stroke}
      />
      <Circle cx={12} cy={12} r={3} stroke={color} {...stroke} />
    </Svg>
  );
}

export function PencilIcon({ color = colors.ink, size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 20H8L18.5 9.5C19.3284 8.67157 19.3284 7.32843 18.5 6.5L17.5 5.5C16.6716 4.67157 15.3284 4.67157 14.5 5.5L4 16V20Z" stroke={color} {...stroke} />
      <Path d="M13 7L17 11" stroke={color} {...stroke} />
    </Svg>
  );
}

// Maletín de «Contratar artista»
export function BriefcaseIcon({ color = colors.ink, size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 9C3 7.89543 3.89543 7 5 7H19C20.1046 7 21 7.89543 21 9V18C21 19.1046 20.1046 20 19 20H5C3.89543 20 3 19.1046 3 18V9Z" stroke={color} {...stroke} />
      <Path d="M8 7V5C8 4.44772 8.44772 4 9 4H15C15.5523 4 16 4.44772 16 5V7" stroke={color} {...stroke} />
      <Path d="M3 13C8.66667 15 15.3333 15 21 13" stroke={color} {...stroke} />
    </Svg>
  );
}

// Calendario de la tarjeta «cuándo» de la página de evento
export function CalendarIcon({ color = colors.ink, size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 7C4 5.89543 4.89543 5 6 5H18C19.1046 5 20 5.89543 20 7V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V7Z" stroke={color} {...stroke} />
      <Path d="M16 3V7M8 3V7M4 11H20" stroke={color} {...stroke} />
    </Svg>
  );
}

// Pin de la tarjeta «dónde» de la página de evento
export function MapPinIcon({ color = colors.ink, size = 20 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M12 21C12 21 5 14.5 5 9.5C5 5.91015 8.13401 3 12 3C15.866 3 19 5.91015 19 9.5C19 14.5 12 21 12 21Z" stroke={color} {...stroke} />
      <Circle cx={12} cy={9.5} r={2.5} stroke={color} {...stroke} />
    </Svg>
  );
}
