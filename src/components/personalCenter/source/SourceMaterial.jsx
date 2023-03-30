import React from "react";
import { Select, Modal, message } from "antd";
import SortImageContainer from "./sort/SortImageContainer";
import arrayMove from "array-move";
import { history } from "../../../App";
import {
  handleFetchGet,
  handleFetchPostJson,
  handleFetchDelete
} from "../../../request/request";
import "../../../style/sourceMaterial";
const { Option } = Select;
const { confirm } = Modal;

const selectList = [
  {
    type: "index",
    title: "PC首页单图"
  },
  {
    type: "mobile",
    title: "小程序首页轮播"
  },
  {
    type: "plot",
    title: "云图汇轮播"
  },
  {
    type: "college",
    title: "云学院轮播"
  },
  {
    type: "analysis",
    title: "云分析轮播"
  },
  {
    type: "PC_plot_hot",
    title: "PC首页云图汇最热"
  },
  {
    type: "PC_plot_new",
    title: "PC首页云图汇最新"
  }
];
class SourceMaterial extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      type: "index",
      imageArr: [],
      maxHeight: 0
    };
  }

  componentDidMount() {
    if (this.props.location.state) {
      this.setState(
        {
          type: this.props.location.state.type
        },
        () => {
          this.getImageList(this.state.type);
        }
      );
    } else {
      this.getImageList(this.state.type);
    }
  }

  getImageList = type => {
    handleFetchGet(`banner/banners/?type=${type}`).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          imageArr: res.data.banner_list,
          maxHeight:
            document.getElementsByClassName("backend-center")[0].offsetHeight -
            240
        });
      }
    });
  };

  handleChange = value => {
    this.setState({
      type: value
    });
    this.getImageList(value);
  };

  onSortEnd = ({ oldIndex, newIndex }) => {
    const { imageArr } = this.state;
    this.setState({
      imageArr: arrayMove(imageArr, oldIndex, newIndex),
      index: arrayMove(imageArr, oldIndex, newIndex)
    });
  };

  addClick = () => {
    history.push({
      pathname: "/backend/source/editMaterial",
      state: {
        pageType: "add",
        type: this.state.type
      }
    });
  };

  editClick = value => {
    history.push({
      pathname: "/backend/source/editMaterial",
      state: {
        pageType: "edit",
        type: this.state.type,
        imageId: value
      }
    });
  };

  deleteClick = value => {
    let that = this;
    confirm({
      title: "确定要删除图片吗?",
      content: "删除后将不可恢复，需要手动再次上传",
      okText: "确定",
      cancelText: "取消",
      okType: "danger",
      onOk() {
        handleFetchDelete(`banner/banner/?id=${value}`).then(res => {
          if (res.data.code === 2000) {
            message.success("删除成功");
            that.getImageList(that.state.type);
          } else {
            message.error("删除失败");
          }
        });
      },
      onCancel() {}
    });
  };

  submitClick = () => {
    const imageArr = this.state.imageArr;
    const orders = [];
    imageArr.forEach(item => {
      orders.push(item.id);
    });
    handleFetchPostJson("banner/order/", { order: orders }).then(res => {
      if (res.data.code === 2000) {
        message.success("提交成功");
      }
    });
  };

  render() {
    const { type, imageArr } = this.state;
    return (
      <div className="source-container">
        <div className="top-title">
          <span>素材中心</span>
          <span>/</span>
          <span className="third-span">上传图片</span>
        </div>
        <div className="border-container"></div>

        <div className="select-container">
          <div className="left-label">选择类别</div>
          <div className="select-element">
            <Select
              value={type}
              style={{ width: 240 }}
              onChange={this.handleChange}
            >
              {selectList.map(item => (
                <Option key={item.type} value={item.type}>
                  {item.title}
                </Option>
              ))}
            </Select>
          </div>
        </div>

        <div className="image-container">
          <div className="left-label">图片添加</div>
          <div
            className="image-element"
            style={{ maxHeight: this.state.maxHeight }}
          >
            <SortImageContainer
              arr={imageArr}
              axis="xy"
              distance={10}
              onSortEnd={this.onSortEnd}
              editClick={this.editClick}
              deleteClick={this.deleteClick}
              addClick={this.addClick}
            />
          </div>
        </div>

        <div className="button-container-other">
          <div className="button" onClick={this.submitClick}>
            确定
          </div>
        </div>
      </div>
    );
  }
}

export default SourceMaterial;
