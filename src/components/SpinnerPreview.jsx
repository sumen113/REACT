import * as Loaders from "react-loader-spinner";

// Small live preview of one react-loader-spinner animation.
const SpinnerPreview = ({ type, color, size = 44 }) => {
  const Loader = Loaders[type] || Loaders.FidgetSpinner;
  return (
    <Loader
      colors={[color, color, color, color, color, color]}
      color={color}
      barColor={color}
      borderColor={color}
      secondaryColor={color}
      dnaColorOne={color}
      dnaColorTwo={color}
      backgroundColor={color}
      height={size}
      width={size}
      radius={9}
      ariaLabel={`${type} preview`}
    />
  );
};

export default SpinnerPreview;
