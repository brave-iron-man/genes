import React, { Component } from "react";
import { storageFn } from "../../../utils/utils";
import { Icon, Popover } from "antd";

class ChartSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;
    return (
      <li
        onClick={() => this.diagramFn("graph")}
        className="chart"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="chart-item1">
              <Icon
                type="caret-right"
                className={`chart-icon${
                  this.props.graphState ? " icon-active" : ""
                }`}
              />
              <div className="chart-txt">
                {this.props.isDensity ? "全局设置" : "图表设置"}
              </div>
            </div>
          </Popover>
        ) : (
          <div className="chart-item1">
            <Icon
              type="caret-right"
              className={`chart-icon${
                this.props.graphState ? " icon-active" : ""
              }`}
            />
            <div className="chart-txt">
              {this.props.isDensity ? "全局设置" : "图表设置"}
            </div>
          </div>
        )}
      </li>
    );
  }
}

class ThemeSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };

  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("theme")}
        className="theme"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="theme-item1">
              <Icon
                type="caret-right"
                className={`theme-icon${
                  this.props.themeState ? " icon-active" : ""
                }`}
              />
              <div className="theme-txt">主标题设置</div>
            </div>
          </Popover>
        ) : (
          <div className="theme-item1">
            <Icon
              type="caret-right"
              className={`theme-icon${
                this.props.themeState ? " icon-active" : ""
              }`}
            />
            <div className="theme-txt">主标题设置</div>
          </div>
        )}
      </li>
    );
  }
}

class XaxisSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("xaxis")}
        className="xaxis"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="xaxis-item1">
              <Icon
                type="caret-right"
                className={`xaxis-icon${
                  this.props.xaxisState ? " icon-active" : ""
                }`}
              />
              <div className="xaxis-txt">
                {this.props.isTag ? "标签设置" : "X轴设置"}
              </div>
            </div>
          </Popover>
        ) : (
          <div className="xaxis-item1">
            <Icon
              type="caret-right"
              className={`xaxis-icon${
                this.props.xaxisState ? " icon-active" : ""
              }`}
            />
            <div className="xaxis-txt">
              {this.props.isTag ? "标签设置" : "X轴设置"}
            </div>
          </div>
        )}
      </li>
    );
  }
}

class YaxisSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }
  diagramFn = (value) => {
    this.props.diagramFn(value);
  };

  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("yaxis")}
        className="yaxis"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="yaxis-item1">
              <Icon
                type="caret-right"
                className={`yaxis-icon${
                  this.props.yaxisState ? " icon-active" : ""
                }`}
              />
              <div className="yaxis-txt">Y轴设置</div>
            </div>
          </Popover>
        ) : (
          <div className="yaxis-item1">
            <Icon
              type="caret-right"
              className={`yaxis-icon${
                this.props.yaxisState ? " icon-active" : ""
              }`}
            />
            <div className="yaxis-txt">Y轴设置</div>
          </div>
        )}
      </li>
    );
  }
}

class LegendSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }
  diagramFn = (value) => {
    this.props.diagramFn(value);
  };

  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("legend")}
        className="yaxis"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="yaxis-item1">
              <Icon
                type="caret-right"
                className={`yaxis-icon${
                  this.props.legendState ? " icon-active" : ""
                }`}
              />
              <div className="yaxis-txt">图例设置</div>
            </div>
          </Popover>
        ) : (
          <div className="yaxis-item1">
            <Icon
              type="caret-right"
              className={`yaxis-icon${
                this.props.legendState ? " icon-active" : ""
              }`}
            />
            <div className="yaxis-txt">图例设置</div>
          </div>
        )}
      </li>
    );
  }
}

//parameter 参数调整
class ParameterSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }
  diagramFn = (value) => {
    this.props.diagramFn(value);
  };

  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("parameter")}
        className="yaxis"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="yaxis-item1">
              <Icon
                type="caret-right"
                className={`yaxis-icon${
                  this.props.parameterState ? " icon-active" : ""
                }`}
              />
              <div className="yaxis-txt">参数调整</div>
            </div>
          </Popover>
        ) : (
          <div className="yaxis-item1">
            <Icon
              type="caret-right"
              className={`yaxis-icon${
                this.props.parameterState ? " icon-active" : ""
              }`}
            />
            <div className="yaxis-txt">参数调整</div>
          </div>
        )}
      </li>
    );
  }
}

class TagSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("tag")}
        className="tagSet"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="tagSet-item1">
              <Icon
                type="caret-right"
                className={`tagSet-icon${
                  this.props.tagState ? " icon-active" : ""
                }`}
              />
              <div className="tagSet-txt">标签设置</div>
            </div>
          </Popover>
        ) : (
          <div className="tagSet-item1">
            <Icon
              type="caret-right"
              className={`tagSet-icon${
                this.props.tagState ? " icon-active" : ""
              }`}
            />
            <div className="tagSet-txt">标签设置</div>
          </div>
        )}
      </li>
    );
  }
}

class ZaxisSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("zaxis")}
        className="yaxis"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="yaxis-item1">
              <Icon
                type="caret-right"
                className={`yaxis-icon${
                  this.props.zaxisState ? " icon-active" : ""
                }`}
              />
              <div className="yaxis-txt">Z轴设置</div>
            </div>
          </Popover>
        ) : (
          <div className="yaxis-item1">
            <Icon
              type="caret-right"
              className={`yaxis-icon${
                this.props.zaxisState ? " icon-active" : ""
              }`}
            />
            <div className="yaxis-txt">Z轴设置</div>
          </div>
        )}
      </li>
    );
  }
}

class CategorySet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };

  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("theme")}
        className="theme"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="theme-item1">
              <Icon
                type="caret-right"
                className={`theme-icon${
                  this.props.themeState ? " icon-active" : ""
                }`}
              />
              <div className="theme-txt">类别设置</div>
            </div>
          </Popover>
        ) : (
          <div className="theme-item1">
            <Icon
              type="caret-right"
              className={`theme-icon${
                this.props.themeState ? " icon-active" : ""
              }`}
            />
            <div className="theme-txt">类别设置</div>
          </div>
        )}
      </li>
    );
  }
}

class NumberSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("xaxis")}
        className="xaxis"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="xaxis-item1">
              <Icon
                type="caret-right"
                className={`xaxis-icon${
                  this.props.xaxisState ? " icon-active" : ""
                }`}
              />
              <div className="xaxis-txt">数值设置</div>
            </div>
          </Popover>
        ) : (
          <div className="xaxis-item1">
            <Icon
              type="caret-right"
              className={`xaxis-icon${
                this.props.xaxisState ? " icon-active" : ""
              }`}
            />
            <div className="xaxis-txt">数值设置</div>
          </div>
        )}
      </li>
    );
  }
}

class ThemeMainSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("themeMain")}
        className="xaxis"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="xaxis-item1">
              <Icon
                type="caret-right"
                className={`xaxis-icon${
                  this.props.themeMainState ? " icon-active" : ""
                }`}
              />
              <div className="xaxis-txt">主图设置</div>
            </div>
          </Popover>
        ) : (
          <div className="xaxis-item1">
            <Icon
              type="caret-right"
              className={`xaxis-icon${
                this.props.themeMainState ? " icon-active" : ""
              }`}
            />
            <div className="xaxis-txt">主图设置</div>
          </div>
        )}
      </li>
    );
  }
}

class BorderSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("border")}
        className="xaxis"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="xaxis-item1">
              <Icon
                type="caret-right"
                className={`xaxis-icon${
                  this.props.borderState ? " icon-active" : ""
                }`}
              />
              <div className="xaxis-txt">边图设置</div>
            </div>
          </Popover>
        ) : (
          <div className="xaxis-item1">
            <Icon
              type="caret-right"
              className={`xaxis-icon${
                this.props.borderState ? " icon-active" : ""
              }`}
            />
            <div className="xaxis-txt">边图设置</div>
          </div>
        )}
      </li>
    );
  }
}

class XaxisMainSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("xaxisMain")}
        className="xaxis"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="xaxis-item1">
              <Icon
                type="caret-right"
                className={`xaxis-icon${
                  this.props.xaxisMainState ? " icon-active" : ""
                }`}
              />
              <div className="xaxis-txt">主图X轴设置</div>
            </div>
          </Popover>
        ) : (
          <div className="xaxis-item1">
            <Icon
              type="caret-right"
              className={`xaxis-icon${
                this.props.xaxisMainState ? " icon-active" : ""
              }`}
            />
            <div className="xaxis-txt">主图X轴设置</div>
          </div>
        )}
      </li>
    );
  }
}

class YaxisMainSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("yaxisMain")}
        className="xaxis"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="xaxis-item1">
              <Icon
                type="caret-right"
                className={`xaxis-icon${
                  this.props.yaxisMainState ? " icon-active" : ""
                }`}
              />
              <div className="xaxis-txt">主图Y轴设置</div>
            </div>
          </Popover>
        ) : (
          <div className="xaxis-item1">
            <Icon
              type="caret-right"
              className={`xaxis-icon${
                this.props.yaxisMainState ? " icon-active" : ""
              }`}
            />
            <div className="xaxis-txt">主图Y轴设置</div>
          </div>
        )}
      </li>
    );
  }
}

class XaxisBorderSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("xaxisBorder")}
        className="xaxis"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="xaxis-item1">
              <Icon
                type="caret-right"
                className={`xaxis-icon${
                  this.props.xaxisBorderState ? " icon-active" : ""
                }`}
              />
              <div className="xaxis-txt">边图X轴设置</div>
            </div>
          </Popover>
        ) : (
          <div className="xaxis-item1">
            <Icon
              type="caret-right"
              className={`xaxis-icon${
                this.props.xaxisBorderState ? " icon-active" : ""
              }`}
            />
            <div className="xaxis-txt">边图X轴设置</div>
          </div>
        )}
      </li>
    );
  }
}

class YaxisBorderSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("yaxisBorder")}
        className="xaxis"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="xaxis-item1">
              <Icon
                type="caret-right"
                className={`xaxis-icon${
                  this.props.yaxisBorderState ? " icon-active" : ""
                }`}
              />
              <div className="xaxis-txt">边图Y轴设置</div>
            </div>
          </Popover>
        ) : (
          <div className="xaxis-item1">
            <Icon
              type="caret-right"
              className={`xaxis-icon${
                this.props.yaxisBorderState ? " icon-active" : ""
              }`}
            />
            <div className="xaxis-txt">边图Y轴设置</div>
          </div>
        )}
      </li>
    );
  }
}

class PanelSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;

    return (
      <li
        onClick={() => this.diagramFn("panel")}
        className="xaxis"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="xaxis-item1">
              <Icon
                type="caret-right"
                className={`xaxis-icon${
                  this.props.panelState ? " icon-active" : ""
                }`}
              />
              <div className="xaxis-txt">
                {this.props.isTag ? "标签设置" : "面板设置"}
              </div>
            </div>
          </Popover>
        ) : (
          <div className="xaxis-item1">
            <Icon
              type="caret-right"
              className={`xaxis-icon${
                this.props.panelState ? " icon-active" : ""
              }`}
            />
            <div className="xaxis-txt">
              {this.props.isTag ? "标签设置" : "面板设置"}
            </div>
          </div>
        )}
      </li>
    );
  }
}

class BorderLineSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;
    return (
      <li
        onClick={() => this.diagramFn("borderLine")}
        className="tagSet"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="tagSet-item1">
              <Icon
                type="caret-right"
                className={`tagSet-icon${
                  this.props.borderLineState ? " icon-active" : ""
                }`}
              />
              <div className="tagSet-txt">边界线设置</div>
            </div>
          </Popover>
        ) : (
          <div className="tagSet-item1">
            <Icon
              type="caret-right"
              className={`tagSet-icon${
                this.props.borderLineState ? " icon-active" : ""
              }`}
            />
            <div className="tagSet-txt">边界线设置</div>
          </div>
        )}
      </li>
    );
  }
}

class WordSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;
    return (
      <li
        onClick={() => this.diagramFn("word")}
        className="tagSet"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="tagSet-item1">
              <Icon
                type="caret-right"
                className={`tagSet-icon${
                  this.props.wordState ? " icon-active" : ""
                }`}
              />
              <div className="tagSet-txt">词汇设置</div>
            </div>
          </Popover>
        ) : (
          <div className="tagSet-item1">
            <Icon
              type="caret-right"
              className={`tagSet-icon${
                this.props.wordState ? " icon-active" : ""
              }`}
            />
            <div className="tagSet-txt">词汇设置</div>
          </div>
        )}
      </li>
    );
  }
}

class CommonSet extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tips: "",
      visible: false,
    };
  }

  static getDerivedStateFromProps(nextProps) {
    if (storageFn("token")) {
      if (nextProps.chartOpen !== undefined) {
        if (nextProps.chartOpen) {
          return {
            visible: false,
          };
        } else {
          return {
            visible: true,
            tips: "尚未生成绘图结果，请先提交绘图！",
          };
        }
      } else {
        return {
          visible: false,
        };
      }
    } else {
      return {
        tips: "您还未登陆，不可点击！",
        visible: true,
      };
    }
  }

  diagramFn = (value) => {
    this.props.diagramFn(value);
  };
  render() {
    const { tips, visible } = this.state;
    return (
      <li
        onClick={() => this.diagramFn("common")}
        className="tagSet"
      >
        {visible ? (
          <Popover
            content={<div>{tips}</div>}
            placement="bottomLeft"
          >
            <div className="tagSet-item1">
              <Icon
                type="caret-right"
                className={`tagSet-icon${
                  this.props.commonState ? " icon-active" : ""
                }`}
              />
              <div className="tagSet-txt">{this.props.name}</div>
            </div>
          </Popover>
        ) : (
          <div className="tagSet-item1">
            <Icon
              type="caret-right"
              className={`tagSet-icon${
                this.props.commonState ? " icon-active" : ""
              }`}
            />
            <div className="tagSet-txt">{this.props.name}</div>
          </div>
        )}
      </li>
    );
  }
}

export {
  ChartSet,
  ThemeSet,
  XaxisSet,
  YaxisSet,
  TagSet,
  ZaxisSet,
  CategorySet,
  NumberSet,
  LegendSet,
  ParameterSet,
  XaxisMainSet,
  YaxisMainSet,
  XaxisBorderSet,
  YaxisBorderSet,
  ThemeMainSet,
  BorderSet,
  PanelSet,
  BorderLineSet,
  WordSet,
  CommonSet,
};
