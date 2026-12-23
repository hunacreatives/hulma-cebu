import Icon, { type IconName } from '../../../components/Icon';

/** A highlight icon on its soft rounded tile. */
export default function HighlightIcon({ name }: { name: IconName }) {
  return (
    <span className="w-14 h-14 md:w-[60px] md:h-[60px] flex items-center justify-center rounded-[18px] bg-gradient-to-br from-hulma-ghost to-hulma-taupe/35 ring-1 ring-inset ring-hulma-taupe/30 text-hulma-brown">
      <Icon name={name} className="text-[26px] md:text-[28px]" strokeWidth={1.4} />
    </span>
  );
}
