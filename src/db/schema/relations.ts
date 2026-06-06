import { relations } from "drizzle-orm";
import { users, accounts, sessions } from "./auth";
import { cmsPage, cmsBlock } from "./cms";
import {
  cart,
  cartItem,
  order,
  orderItem,
  payment,
  shipment,
  shipmentEvent,
  productReview,
} from "./commerce";
import {
  roles,
  groups,
  permissions,
  userRoles,
  userGroups,
  groupRoles,
  rolePermissions,
  groupPermissions,
  userPermissions,
} from "./acl";
import { products } from "./products";
import { productType, productTypeField } from "./product-types";
import { productLayout, layoutBlock } from "./product-layout";
import { productCategory } from "./categories";
import { collection, productCollection } from "./collections";
import { inventoryItem, inventoryTransaction } from "./inventory";
import {
  metaTable,
  metaField,
  metaRelationship,
  metaRecord,
} from "./metadata";
import {
  formConfig,
  formTab,
  formSection,
  formFieldPlacement,
} from "./form-designer";

export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
  sessions: many(sessions),
  roles: many(userRoles),
  groups: many(userGroups),
  permissions: many(userPermissions),
  createdProducts: many(products),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const rolesRelations = relations(roles, ({ many }) => ({
  users: many(userRoles),
  groups: many(groupRoles),
  permissions: many(rolePermissions),
}));

export const groupsRelations = relations(groups, ({ many }) => ({
  users: many(userGroups),
  roles: many(groupRoles),
  permissions: many(groupPermissions),
}));

export const permissionsRelations = relations(permissions, ({ many }) => ({
  roles: many(rolePermissions),
  groups: many(groupPermissions),
  users: many(userPermissions),
}));

export const userRolesRelations = relations(userRoles, ({ one }) => ({
  user: one(users, { fields: [userRoles.userId], references: [users.id] }),
  role: one(roles, { fields: [userRoles.roleId], references: [roles.id] }),
}));

export const userGroupsRelations = relations(userGroups, ({ one }) => ({
  user: one(users, { fields: [userGroups.userId], references: [users.id] }),
  group: one(groups, { fields: [userGroups.groupId], references: [groups.id] }),
}));

export const groupRolesRelations = relations(groupRoles, ({ one }) => ({
  group: one(groups, { fields: [groupRoles.groupId], references: [groups.id] }),
  role: one(roles, { fields: [groupRoles.roleId], references: [roles.id] }),
}));

export const rolePermissionsRelations = relations(rolePermissions, ({ one }) => ({
  role: one(roles, {
    fields: [rolePermissions.roleId],
    references: [roles.id],
  }),
  permission: one(permissions, {
    fields: [rolePermissions.permissionId],
    references: [permissions.id],
  }),
}));

export const groupPermissionsRelations = relations(
  groupPermissions,
  ({ one }) => ({
    group: one(groups, {
      fields: [groupPermissions.groupId],
      references: [groups.id],
    }),
    permission: one(permissions, {
      fields: [groupPermissions.permissionId],
      references: [permissions.id],
    }),
  }),
);

export const userPermissionsRelations = relations(
  userPermissions,
  ({ one }) => ({
    user: one(users, {
      fields: [userPermissions.userId],
      references: [users.id],
    }),
    permission: one(permissions, {
      fields: [userPermissions.permissionId],
      references: [permissions.id],
    }),
  }),
);

export const productsRelations = relations(products, ({ one, many }) => ({
  creator: one(users, { fields: [products.createdBy], references: [users.id] }),
  productType: one(productType, {
    fields: [products.typeId],
    references: [productType.id],
  }),
  layout: one(productLayout, {
    fields: [products.layoutId],
    references: [productLayout.id],
  }),
  category: one(productCategory, {
    fields: [products.categoryId],
    references: [productCategory.id],
  }),
  collections: many(productCollection),
  inventoryItem: one(inventoryItem, {
    fields: [products.id],
    references: [inventoryItem.productId],
  }),
  reviews: many(productReview),
}));

export const productTypeRelations = relations(productType, ({ many }) => ({
  fields: many(productTypeField),
  products: many(products),
}));

export const productTypeFieldRelations = relations(
  productTypeField,
  ({ one }) => ({
    productType: one(productType, {
      fields: [productTypeField.productTypeId],
      references: [productType.id],
    }),
  }),
);

export const metaTableRelations = relations(metaTable, ({ many }) => ({
  fields: many(metaField),
  sourceRelationships: many(metaRelationship, {
    relationName: "sourceTable",
  }),
  targetRelationships: many(metaRelationship, {
    relationName: "targetTable",
  }),
  records: many(metaRecord),
}));

export const metaFieldRelations = relations(metaField, ({ one }) => ({
  table: one(metaTable, {
    fields: [metaField.tableId],
    references: [metaTable.id],
  }),
}));

export const metaRelationshipRelations = relations(
  metaRelationship,
  ({ one }) => ({
    sourceTable: one(metaTable, {
      fields: [metaRelationship.sourceTableId],
      references: [metaTable.id],
      relationName: "sourceTable",
    }),
    targetTable: one(metaTable, {
      fields: [metaRelationship.targetTableId],
      references: [metaTable.id],
      relationName: "targetTable",
    }),
    sourceField: one(metaField, {
      fields: [metaRelationship.sourceFieldId],
      references: [metaField.id],
    }),
    targetField: one(metaField, {
      fields: [metaRelationship.targetFieldId],
      references: [metaField.id],
    }),
    junctionTable: one(metaTable, {
      fields: [metaRelationship.junctionTableId],
      references: [metaTable.id],
    }),
  }),
);

export const productCategoryRelations = relations(
  productCategory,
  ({ one, many }) => ({
    parent: one(productCategory, {
      fields: [productCategory.parentId],
      references: [productCategory.id],
      relationName: "categoryParent",
    }),
    children: many(productCategory, {
      relationName: "categoryParent",
    }),
    products: many(products),
  }),
);

export const collectionRelations = relations(collection, ({ many }) => ({
  productCollections: many(productCollection),
}));

export const productCollectionRelations = relations(
  productCollection,
  ({ one }) => ({
    product: one(products, {
      fields: [productCollection.productId],
      references: [products.id],
    }),
    collection: one(collection, {
      fields: [productCollection.collectionId],
      references: [collection.id],
    }),
  }),
);

export const inventoryItemRelations = relations(
  inventoryItem,
  ({ one, many }) => ({
    product: one(products, {
      fields: [inventoryItem.productId],
      references: [products.id],
    }),
    transactions: many(inventoryTransaction),
  }),
);

export const inventoryTransactionRelations = relations(
  inventoryTransaction,
  ({ one }) => ({
    item: one(inventoryItem, {
      fields: [inventoryTransaction.itemId],
      references: [inventoryItem.id],
    }),
    creator: one(users, {
      fields: [inventoryTransaction.createdBy],
      references: [users.id],
    }),
  }),
);

export const productLayoutRelations = relations(
  productLayout,
  ({ many }) => ({
    blocks: many(layoutBlock),
    products: many(products),
  }),
);

export const layoutBlockRelations = relations(layoutBlock, ({ one }) => ({
  layout: one(productLayout, {
    fields: [layoutBlock.layoutId],
    references: [productLayout.id],
  }),
}));

export const metaRecordRelations = relations(metaRecord, ({ one }) => ({
  table: one(metaTable, {
    fields: [metaRecord.tableId],
    references: [metaTable.id],
  }),
  creator: one(users, {
    fields: [metaRecord.createdBy],
    references: [users.id],
  }),
}));

export const formConfigRelations = relations(formConfig, ({ one, many }) => ({
  table: one(metaTable, {
    fields: [formConfig.tableId],
    references: [metaTable.id],
  }),
  tabs: many(formTab),
}));

export const formTabRelations = relations(formTab, ({ one, many }) => ({
  form: one(formConfig, {
    fields: [formTab.formId],
    references: [formConfig.id],
  }),
  sections: many(formSection),
}));

export const formSectionRelations = relations(
  formSection,
  ({ one, many }) => ({
    tab: one(formTab, {
      fields: [formSection.tabId],
      references: [formTab.id],
    }),
    fieldPlacements: many(formFieldPlacement),
  }),
);

export const formFieldPlacementRelations = relations(
  formFieldPlacement,
  ({ one }) => ({
    section: one(formSection, {
      fields: [formFieldPlacement.sectionId],
      references: [formSection.id],
    }),
    field: one(metaField, {
      fields: [formFieldPlacement.fieldId],
      references: [metaField.id],
    }),
  }),
);

// ── Commerce ──────────────────────────────────────────────────────────────

export const cartRelations = relations(cart, ({ one, many }) => ({
  user: one(users, { fields: [cart.userId], references: [users.id] }),
  items: many(cartItem),
}));

export const cartItemRelations = relations(cartItem, ({ one }) => ({
  cart: one(cart, { fields: [cartItem.cartId], references: [cart.id] }),
  product: one(products, {
    fields: [cartItem.productId],
    references: [products.id],
  }),
}));

export const orderRelations = relations(order, ({ one, many }) => ({
  user: one(users, { fields: [order.userId], references: [users.id] }),
  items: many(orderItem),
  payment: one(payment, { fields: [order.id], references: [payment.orderId] }),
  shipments: many(shipment),
}));

export const orderItemRelations = relations(orderItem, ({ one }) => ({
  order: one(order, { fields: [orderItem.orderId], references: [order.id] }),
  product: one(products, {
    fields: [orderItem.productId],
    references: [products.id],
  }),
}));

export const paymentRelations = relations(payment, ({ one }) => ({
  order: one(order, { fields: [payment.orderId], references: [order.id] }),
}));

export const shipmentRelations = relations(shipment, ({ one, many }) => ({
  order: one(order, { fields: [shipment.orderId], references: [order.id] }),
  events: many(shipmentEvent),
}));

export const shipmentEventRelations = relations(shipmentEvent, ({ one }) => ({
  shipment: one(shipment, {
    fields: [shipmentEvent.shipmentId],
    references: [shipment.id],
  }),
}));

// ── Reviews ───────────────────────────────────────────────────────────────

export const productReviewRelations = relations(productReview, ({ one }) => ({
  product: one(products, {
    fields: [productReview.productId],
    references: [products.id],
  }),
  user: one(users, {
    fields: [productReview.userId],
    references: [users.id],
  }),
}));

// ── CMS ───────────────────────────────────────────────────────────────────

export const cmsPageRelations = relations(cmsPage, ({ many }) => ({
  blocks: many(cmsBlock),
}));

export const cmsBlockRelations = relations(cmsBlock, ({ one }) => ({
  page: one(cmsPage, {
    fields: [cmsBlock.pageId],
    references: [cmsPage.id],
  }),
}));
