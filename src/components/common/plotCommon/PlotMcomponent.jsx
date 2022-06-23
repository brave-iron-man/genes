import React, { Component } from "react";


class PlotChartType extends Component {
    render() {
        const {
            labelName,

        } = this.props;
        return (
            <div
                className="muti-checked-icon-component"
                style={{ ...multiCheckedIconStyle }}
            >
                <span className="mc-icon-component-label" style={{ ...labelNameStyle }}>
                    {labelName}
                </span>
                <div
                    className="mc-icon-component-wrap"
                    style={{ ...multiCheckedIconWrap }}
                >
                    {imgArr.map((item, index) => (
                        <Tooltip title={item.title} key={item.title}>
                            <span
                                onClick={() => multiChange(item.checked, index)}
                                className="mci-component-wrap_span"
                                style={{ ...iconContainerStyle }}
                            >
                                {iconType === "simple" ? (
                                    <IconFont
                                        icon={item.icon}
                                        style={{
                                            fontSize: 30,
                                            ...iconStyle
                                        }}
                                    />
                                ) : (
                                    <IconFontSymbol
                                        icon={item.checked ? item.iconActive : item.icon}
                                        style={{
                                            fontSize: 30,
                                            ...iconStyle
                                        }}
                                    />
                                )}
                            </span>
                        </Tooltip>
                    ))}
                </div>
            </div>
        );
    }
}


export{
    PlotChartType,
}