import React, { PureComponent, Component, Fragment } from "react";
import MyCollectionComponent from "./MyCollectionComponent";
import "../../style/myCollection";
export default class MyCollection extends Component {
  state = {};

  render() {
    return (
      <Fragment>
        <MyCollectionComponent type="collection" />
      </Fragment>
    );
  }
}
